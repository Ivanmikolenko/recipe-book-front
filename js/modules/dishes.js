window.DishesModule = {
    dishes: [],
    allProducts: [],
    currentDishImages: [],
    filters: {
        search: '',
        category: '',
        flags: []
    },
    
    async init() {
        await this.loadProducts();
        await this.load();
        this.render();
    },
    
    async loadProducts() {
        try {
            this.allProducts = await API.get('/products');
        } catch (error) {
            console.error('Failed to load products', error);
        }
    },
    
    async load() {
        try {
            const params = new URLSearchParams();
            if (this.filters.search) params.append('search', this.filters.search);
            if (this.filters.category) params.append('category', this.filters.category);
            if (this.filters.flags.length) params.append('flags', this.filters.flags.join(','));
            
            const query = params.toString();
            this.dishes = await API.get(`/dishes${query ? '?' + query : ''}`);
            console.log('Dishes loaded:', this.dishes);
        } catch (error) {
            Utils.showError(error.message);
        }
    },
    
    render() {
        const container = document.getElementById('dishes-view');
        if (!container) {
            console.error('dishes-view container not found');
            return;
        }
        
        container.innerHTML = `
            <div class="toolbar">
                <button class="btn btn-primary" onclick="DishesModule.showForm()">+ Добавить блюдо</button>
            </div>
            
            <div class="filters">
                <input type="text" id="dishes-search" placeholder="Поиск..." value="${this.filters.search}">
                
                <select id="dishes-category">
                    <option value="">Все категории</option>
                    <option value="ДЕСЕРТ" ${this.filters.category === 'ДЕСЕРТ' ? 'selected' : ''}>Десерт</option>
                    <option value="ПЕРВОЕ" ${this.filters.category === 'ПЕРВОЕ' ? 'selected' : ''}>Первое</option>
                    <option value="ВТОРОЕ" ${this.filters.category === 'ВТОРОЕ' ? 'selected' : ''}>Второе</option>
                    <option value="НАПИТОК" ${this.filters.category === 'НАПИТОК' ? 'selected' : ''}>Напиток</option>
                    <option value="САЛАТ" ${this.filters.category === 'САЛАТ' ? 'selected' : ''}>Салат</option>
                    <option value="СУП" ${this.filters.category === 'СУП' ? 'selected' : ''}>Суп</option>
                    <option value="ПЕРЕКУС" ${this.filters.category === 'ПЕРЕКУС' ? 'selected' : ''}>Перекус</option>
                </select>
                
                <div class="flag-filters">
                    <label><input type="checkbox" value="ВЕГАН" ${this.filters.flags.includes('ВЕГАН') ? 'checked' : ''}> Веган</label>
                    <label><input type="checkbox" value="БЕЗ_ГЛЮТЕНА" ${this.filters.flags.includes('БЕЗ_ГЛЮТЕНА') ? 'checked' : ''}> Без глютена</label>
                    <label><input type="checkbox" value="БЕЗ_САХАРА" ${this.filters.flags.includes('БЕЗ_САХАРА') ? 'checked' : ''}> Без сахара</label>
                </div>
            </div>
            
            <div class="items-grid">
                ${this.dishes.map(dish => this.renderCard(dish)).join('')}
            </div>
        `;
        
        this.attachFilters();
        this.loadCardImages();
    },
    
   renderCard(dish) {
        const flagsHtml = (dish.flags || []).map(f => 
            `<span class="flag">${Utils.getFlagLabel(f)}</span>`
        ).join('');
        
        const validImages = Utils.getValidImages ? Utils.getValidImages(dish.photos) : (dish.photos || []);
        const firstPhoto = validImages.length > 0 ? validImages[0] : null;
        const photoCount = validImages.length;
        const photoIndicator = photoCount > 1 ? `<span class="photo-count">📷 ${photoCount}</span>` : '';
        
        const imageHtml = firstPhoto 
            ? `<div class="card__image" data-image-url="${this.escapeHtml(firstPhoto)}">
                <img src="" alt="${this.escapeHtml(dish.name)}">
                ${photoIndicator}
            </div>`
            : `<div class="card__image" style="background:#f0f0f0; display:flex; align-items:center; justify-content:center; min-height:120px;">
                🍲 Нет фото
            </div>`;
        
        return `
            <div class="card">
                ${imageHtml}
                <div class="card__title">${this.escapeHtml(dish.name)}</div>
                <div class="card__info">🔥 ${Math.round(dish.calories)} ккал | 🥩 ${dish.proteins.toFixed(1)}г | 🧈 ${dish.fats.toFixed(1)}г | 🍚 ${dish.carbs.toFixed(1)}г</div>
                <div class="card__info">📁 ${dish.category || '—'}</div>
                <div class="card__flags">${flagsHtml}</div>
                <div class="card__actions">
                    <button class="btn" onclick="DishesModule.view(${dish.id})">👁️ Просмотр</button>
                    <button class="btn btn-warning" onclick="DishesModule.edit(${dish.id})">✏️ Редактировать</button>
                    <button class="btn btn-danger" onclick="DishesModule.delete(${dish.id}, '${this.escapeHtml(dish.name)}')">🗑️ Удалить</button>
                </div>
            </div>
        `;
    },
    
    loadCardImages() {
        const imageContainers = document.querySelectorAll('#dishes-view .card__image');
        imageContainers.forEach(container => {
            const imageUrl = container.dataset.imageUrl;
            if (imageUrl) {
                const img = container.querySelector('img');
                if (img) {
                    Utils.loadImage(imageUrl, (success) => {
                        if (success && img) {
                            img.src = imageUrl;
                        } else if (img) {
                            container.innerHTML = `<div style="width:100%; height:120px; background:#f0f0f0; display:flex; align-items:center; justify-content:center; border-radius:8px;">
                                ⚠️ Не загружено
                            </div>`;
                            Utils.showWarning(`Не удалось загрузить изображение для блюда`);
                        }
                    });
                }
            }
        });
    },
    
    escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    },
    
    attachFilters() {
        const searchInput = document.getElementById('dishes-search');
        const categorySelect = document.getElementById('dishes-category');
        const flagCheckboxes = document.querySelectorAll('#dishes-view .flag-filters input');
        
        if (searchInput) {
            searchInput.oninput = (e) => {
                this.filters.search = e.target.value;
                this.applyFilters();
            };
        }
        
        if (categorySelect) {
            categorySelect.onchange = (e) => {
                this.filters.category = e.target.value;
                this.applyFilters();
            };
        }
        
        if (flagCheckboxes.length) {
            flagCheckboxes.forEach(cb => {
                cb.onchange = () => {
                    this.filters.flags = Array.from(flagCheckboxes)
                        .filter(cb => cb.checked)
                        .map(cb => cb.value);
                    this.applyFilters();
                };
            });
        }
    },
    
    async applyFilters() {
        await this.load();
        this.render();
    },
    
    async showForm(dishId = null) {
        await this.loadProducts();
        Utils.showModal('dish-modal');
        document.getElementById('dish-modal-title').textContent = dishId ? 'Редактировать блюдо' : 'Добавить блюдо';
        
        if (dishId) {
            const dish = await API.get(`/dishes/${dishId}`);
            this.fillForm(dish);
        } else {
            this.clearForm();
        }
        
        this.attachPortionSizeListener();
        
        const form = document.getElementById('dish-form');
        form.onsubmit = async (e) => {
            e.preventDefault();
            await this.save(dishId);
        };
    },
    
    fillForm(dish) {
        document.getElementById('dish-id').value = dish.id;
        document.getElementById('dish-name').value = dish.name;
        document.getElementById('dish-photos').value = (dish.photos || []).join(',');
        document.getElementById('dish-portion-size').value = dish.portionSizeG;

        const categorySelect = document.getElementById('dish-category-select');
        if (dish.category && categorySelect) {
            categorySelect.value = dish.category;
        } else if (categorySelect) {
            categorySelect.value = '';
        }
        
        document.getElementById('dish-calories').value = dish.calories.toFixed(2);
        document.getElementById('dish-proteins').value = dish.proteins.toFixed(2);
        document.getElementById('dish-fats').value = dish.fats.toFixed(2);
        document.getElementById('dish-carbs').value = dish.carbs.toFixed(2);
        
        const compositionContainer = document.getElementById('dish-composition');
        if (compositionContainer) {
            compositionContainer.innerHTML = '';
            (dish.composition || []).forEach(item => {
                this.addCompositionItem(item.productId, item.quantityG);
            });
            
            if ((dish.composition || []).length === 0) {
                this.addCompositionItem();
            }
        }
        
        if (dish.photos && dish.photos.length > 0) {
            dish.photos.forEach(photo => {
                Utils.loadImage(photo, (success) => {
                    if (!success) {
                        Utils.showWarning(`Фото блюда "${dish.name}" не загружается: ${photo}`);
                    }
                });
            });
        }
        
        this.updateFlagsAvailability();
    },
    
    clearForm() {
        document.getElementById('dish-id').value = '';
        document.getElementById('dish-name').value = '';
        document.getElementById('dish-photos').value = '';
        document.getElementById('dish-portion-size').value = '100';
        document.getElementById('dish-category-select').value = '';
        document.getElementById('dish-calories').value = '';
        document.getElementById('dish-proteins').value = '';
        document.getElementById('dish-fats').value = '';
        document.getElementById('dish-carbs').value = '';
        
        const compositionContainer = document.getElementById('dish-composition');
        if (compositionContainer) {
            compositionContainer.innerHTML = '';
            this.addCompositionItem();
        }
        
        const checkboxes = document.querySelectorAll('#dish-form input[type="checkbox"]');
        checkboxes.forEach(cb => {
            cb.checked = false;
            cb.disabled = true;
        });
    },
    
    addCompositionItem(productId = null, quantity = null) {
        const container = document.getElementById('dish-composition');
        if (!container) return;
        
        const div = document.createElement('div');
        div.className = 'composition-item';
        
        const select = document.createElement('select');
        select.className = 'product-select';
        select.style.flex = '2';
        select.style.marginRight = '10px';
        select.innerHTML = '<option value="">Выберите продукт</option>';
        
        if (this.allProducts && this.allProducts.length > 0) {
            this.allProducts.forEach(p => {
                const option = document.createElement('option');
                option.value = p.id;
                option.textContent = `${p.name} (${p.calories} ккал/100г)`;
                if (productId == p.id) option.selected = true;
                select.appendChild(option);
            });
        }
        
        const input = document.createElement('input');
        input.type = 'number';
        input.placeholder = 'Кол-во (г)';
        input.value = quantity || '';
        input.step = '0.1';
        input.style.flex = '1';
        input.style.marginRight = '10px';
        
        const removeBtn = document.createElement('button');
        removeBtn.textContent = '✖';
        removeBtn.type = 'button';
        removeBtn.style.padding = '5px 10px';
        removeBtn.onclick = () => {
            div.remove();
            this.updateCalculatedNutrition();
            this.updateFlagsAvailability();
        };
        
        select.onchange = () => {
            this.updateCalculatedNutrition();
            this.updateFlagsAvailability();
        };
        input.oninput = () => {
            this.updateCalculatedNutrition();
            this.updateFlagsAvailability();
        };
        
        div.appendChild(select);
        div.appendChild(input);
        div.appendChild(removeBtn);
        container.appendChild(div);
        
        this.updateCalculatedNutrition();
    },
    
    updateCalculatedNutrition() {
        let totalCalories = 0;
        let totalProteins = 0;
        let totalFats = 0;
        let totalCarbs = 0;
        let totalIngredientsWeight = 0;
        
        const items = document.querySelectorAll('#dish-composition .composition-item');
        items.forEach(item => {
            const select = item.querySelector('.product-select');
            const quantity = parseFloat(item.querySelector('input').value) || 0;
            const productId = parseInt(select.value);
            
            if (productId && quantity > 0) {
                const product = this.allProducts.find(p => p.id === productId);
                if (product) {
                    const ratio = quantity / 100;
                    totalCalories += product.calories * ratio;
                    totalProteins += product.proteins * ratio;
                    totalFats += product.fats * ratio;
                    totalCarbs += product.carbs * ratio;
                    totalIngredientsWeight += quantity;
                }
            }
        });
        
        const portionSizeInput = document.getElementById('dish-portion-size');
        let portionSize = parseFloat(portionSizeInput.value) || totalIngredientsWeight;
        
        let finalCalories = totalCalories;
        let finalProteins = totalProteins;
        let finalFats = totalFats;
        let finalCarbs = totalCarbs;
        
        if (totalIngredientsWeight > 0 && Math.abs(portionSize - totalIngredientsWeight) > 0.01) {
            const ratio = portionSize / totalIngredientsWeight;
            finalCalories = totalCalories * ratio;
            finalProteins = totalProteins * ratio;
            finalFats = totalFats * ratio;
            finalCarbs = totalCarbs * ratio;
            
            console.log(`Пересчёт КБЖУ: вес ингредиентов=${totalIngredientsWeight}г, вес порции=${portionSize}г, коэффициент=${ratio}`);
        }
        
        document.getElementById('dish-calories').value = finalCalories.toFixed(2);
        document.getElementById('dish-proteins').value = finalProteins.toFixed(2);
        document.getElementById('dish-fats').value = finalFats.toFixed(2);
        document.getElementById('dish-carbs').value = finalCarbs.toFixed(2);

        this.showWeightWarning(totalIngredientsWeight, portionSize);
    },
    showWeightWarning(ingredientsWeight, portionSize) {

        const oldWarning = document.getElementById('weight-warning');
        if (oldWarning) oldWarning.remove();
        
        if (ingredientsWeight > 0 && Math.abs(portionSize - ingredientsWeight) > 0.01) {
            const form = document.getElementById('dish-form');
            const warningDiv = document.createElement('div');
            warningDiv.id = 'weight-warning';
            warningDiv.style.cssText = 'background: #fff3cd; border: 1px solid #ffc107; padding: 10px; border-radius: 5px; margin-bottom: 15px;';
            warningDiv.innerHTML = `
                ⚠️ <strong>Внимание!</strong><br>
                Суммарный вес ингредиентов: ${ingredientsWeight}г<br>
                Вес порции: ${portionSize}г<br>
                КБЖУ пересчитано с коэффициентом ${(portionSize / ingredientsWeight).toFixed(2)}
            `;
            
            const compositionGroup = document.querySelector('#dish-form .form-group:has(#dish-composition)');
            if (compositionGroup) {
                compositionGroup.insertBefore(warningDiv, document.getElementById('dish-composition'));
            }
        }
    },

    attachPortionSizeListener() {
        const portionSizeInput = document.getElementById('dish-portion-size');
        if (portionSizeInput) {
            portionSizeInput.addEventListener('input', () => {
                this.updateCalculatedNutrition();
            });
        }
    },
    
    updateFlagsAvailability() {
        let allVegan = true;
        let allGlutenFree = true;
        let allSugarFree = true;
        
        const items = document.querySelectorAll('#dish-composition .composition-item');
        
        if (items.length === 0) {
            allVegan = allGlutenFree = allSugarFree = false;
        }
        
        items.forEach(item => {
            const select = item.querySelector('.product-select');
            const productId = parseInt(select.value);
            
            if (productId) {
                const product = this.allProducts.find(p => p.id === productId);
                if (product) {
                    const flags = product.flags || [];
                    if (!flags.includes('ВЕГАН')) allVegan = false;
                    if (!flags.includes('БЕЗ_ГЛЮТЕНА')) allGlutenFree = false;
                    if (!flags.includes('БЕЗ_САХАРА')) allSugarFree = false;
                }
            } else {
                allVegan = allGlutenFree = allSugarFree = false;
            }
        });
        
        const veganCheckbox = document.querySelector('#dish-form input[value="ВЕГАН"]');
        const glutenCheckbox = document.querySelector('#dish-form input[value="БЕЗ_ГЛЮТЕНА"]');
        const sugarCheckbox = document.querySelector('#dish-form input[value="БЕЗ_САХАРА"]');
        
        if (veganCheckbox) {
            veganCheckbox.disabled = !allVegan;
            if (!allVegan) veganCheckbox.checked = false;
        }
        if (glutenCheckbox) {
            glutenCheckbox.disabled = !allGlutenFree;
            if (!allGlutenFree) glutenCheckbox.checked = false;
        }
        if (sugarCheckbox) {
            sugarCheckbox.disabled = !allSugarFree;
            if (!allSugarFree) sugarCheckbox.checked = false;
        }
    },
    
    async save(dishId) {
        const composition = [];
        const items = document.querySelectorAll('#dish-composition .composition-item');
        
        items.forEach(item => {
            const productId = parseInt(item.querySelector('.product-select').value);
            const quantity = parseFloat(item.querySelector('input').value);
            if (productId && quantity > 0) {
                composition.push({ productId, quantityG: quantity });
            }
        });
        
        if (composition.length === 0) {
            Utils.showError('Добавьте хотя бы один продукт в состав блюда');
            return;
        }
        
        const photosStr = document.getElementById('dish-photos').value;
        const photos = photosStr ? photosStr.split(',').map(p => p.trim()).filter(p => p) : [];
        
        const categoryValue = document.getElementById('dish-category-select').value;
        
        const data = {
            name: document.getElementById('dish-name').value,
            photos: photos,
            composition: composition,
            portionSizeG: parseFloat(document.getElementById('dish-portion-size').value),
            category: categoryValue === '' ? null : categoryValue,  // ← если пусто, отправляем null
            calories: parseFloat(document.getElementById('dish-calories').value),
            proteins: parseFloat(document.getElementById('dish-proteins').value),
            fats: parseFloat(document.getElementById('dish-fats').value),
            carbs: parseFloat(document.getElementById('dish-carbs').value),
            flags: Array.from(document.querySelectorAll('#dish-form input[type="checkbox"]:checked:not(:disabled)')).map(cb => cb.value)
        };
        
        try {
            if (dishId) {
                await API.put(`/dishes/${dishId}`, data);
                Utils.showSuccess('Блюдо обновлено');
            } else {
                await API.post('/dishes', data);
                Utils.showSuccess('Блюдо создано');
            }
            Utils.hideModal('dish-modal');
            await this.load();
            this.render();
        } catch (error) {
            Utils.showError(error.message);
        }
    },
    
    async view(id) {
        const dish = await API.get(`/dishes/${id}`);
        
        let imageHtml = '';
        const firstPhoto = Utils.getFirstValidImage ? Utils.getFirstValidImage(dish.photos) : (dish.photos && dish.photos[0]);
        
        if (firstPhoto) {
            await new Promise((resolve) => {
                Utils.loadImage(firstPhoto, (success) => {
                    if (success) {
                        imageHtml = `<img src="${firstPhoto}" alt="${this.escapeHtml(dish.name)}" style="max-width:100%; max-height:300px; border-radius:8px; margin-bottom:15px;">`;
                    } else {
                        imageHtml = `<div style="background:#f0f0f0; padding:40px; text-align:center; border-radius:8px; margin-bottom:15px;">⚠️ Изображение не загрузилось</div>`;
                        Utils.showWarning(`Не удалось загрузить фото блюда "${dish.name}"`);
                    }
                    resolve();
                });
            });
        } else {
            imageHtml = `<div style="background:#f0f0f0; padding:40px; text-align:center; border-radius:8px; margin-bottom:15px;">🍲 Нет фото</div>`;
        }
        
        const compositionHtml = (dish.composition || []).map(item => 
            `<li>${item.productName} — ${item.quantityG}г</li>`
        ).join('');
        
        const content = document.getElementById('view-content');
        content.innerHTML = `
            ${imageHtml}
            <h2>${this.escapeHtml(dish.name)}</h2>
            <p><strong>КБЖУ:</strong> ${Math.round(dish.calories)} ккал, ${dish.proteins.toFixed(1)}г б, ${dish.fats.toFixed(1)}г ж, ${dish.carbs.toFixed(1)}г у</p>
            <p><strong>Категория:</strong> ${dish.category || '—'}</p>
            <p><strong>Состав:</strong></p>
            <ul>${compositionHtml || '<li>—</li>'}</ul>
            <p><strong>Флаги:</strong> ${(dish.flags || []).map(f => Utils.getFlagLabel(f)).join(', ') || '—'}</p>
            <p><strong>Создан:</strong> ${Utils.formatDate(dish.createdAt)}</p>
            <p><strong>Изменён:</strong> ${Utils.formatDate(dish.updatedAt)}</p>
        `;
        Utils.showModal('view-modal');
    },
    
    setMainImage(index) {
        if (!this.currentDishImages || !this.currentDishImages[index]) return;
        
        const mainImg = document.getElementById('gallery-main-img');
        if (mainImg) {
            Utils.loadImage(this.currentDishImages[index], (success) => {
                if (success) {
                    mainImg.src = this.currentDishImages[index];
                }
            });
        }
        
        const thumbs = document.querySelectorAll('.gallery-thumb');
        thumbs.forEach((thumb, i) => {
            if (i === index) {
                thumb.classList.add('active');
            } else {
                thumb.classList.remove('active');
            }
        });
    },
    
    async edit(id) {
        await this.showForm(id);
    },
    
    async delete(id, name) {
        if (!Utils.confirm(`Удалить блюдо "${name}"?`)) return;
        
        try {
            await API.delete(`/dishes/${id}`);
            Utils.showSuccess('Блюдо удалено');
            await this.load();
            this.render();
        } catch (error) {
            Utils.showError(error.message);
        }
    }
};