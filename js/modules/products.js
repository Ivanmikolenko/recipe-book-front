window.ProductsModule = {
    products: [],
    filters: {
        search: '',
        category: '',
        cookingRequired: '',
        flags: [],
        sortBy: 'name'
    },
    
    async init() {
        await this.load();
        this.render();
        this.attachEvents();
    },
    
    async load() {
        try {
            const params = new URLSearchParams();
            if (this.filters.search) params.append('search', this.filters.search);
            if (this.filters.category) params.append('category', this.filters.category);
            if (this.filters.cookingRequired) params.append('cookingRequired', this.filters.cookingRequired);
            if (this.filters.flags.length) params.append('flags', this.filters.flags.join(','));
            if (this.filters.sortBy) params.append('sortBy', this.filters.sortBy);
            
            const query = params.toString();
            this.products = await API.get(`/products${query ? '?' + query : ''}`);
        } catch (error) {
            Utils.showError(error.message);
        }
    },
    
    render() {
        const container = document.getElementById('products-view');
        if (!container) return;
        
        container.innerHTML = `
            <div class="toolbar">
                <button class="btn btn-primary" onclick="ProductsModule.showForm()">+ Добавить продукт</button>
            </div>
            
            <div class="filters">
                <input type="text" id="products-search" placeholder="Поиск..." value="${this.filters.search}">
                
                <select id="products-category">
                    <option value="">Все категории</option>
                    <option value="ОВОЩИ" ${this.filters.category === 'ОВОЩИ' ? 'selected' : ''}>Овощи</option>
                    <option value="МЯСНОЙ" ${this.filters.category === 'МЯСНОЙ' ? 'selected' : ''}>Мясной</option>
                    <option value="ЗЕЛЕНЬ" ${this.filters.category === 'ЗЕЛЕНЬ' ? 'selected' : ''}>Зелень</option>
                    <option value="СПЕЦИИ" ${this.filters.category === 'СПЕЦИИ' ? 'selected' : ''}>Специи</option>
                    <option value="КРУПЫ" ${this.filters.category === 'КРУПЫ' ? 'selected' : ''}>Крупы</option>
                    <option value="КОНСЕРВЫ" ${this.filters.category === 'КОНСЕРВЫ' ? 'selected' : ''}>Консервы</option>
                    <option value="ЖИДКОСТЬ" ${this.filters.category === 'ЖИДКОСТЬ' ? 'selected' : ''}>Жидкость</option>
                    <option value="СЛАДОСТИ" ${this.filters.category === 'СЛАДОСТИ' ? 'selected' : ''}>Сладости</option>
                </select>
                
                <select id="products-cooking">
                    <option value="">Все</option>
                    <option value="ГОТОВЫЙ_К_УПОТРЕБЛЕНИЮ" ${this.filters.cookingRequired === 'ГОТОВЫЙ_К_УПОТРЕБЛЕНИЮ' ? 'selected' : ''}>Готовый</option>
                    <option value="ПОЛУФАБРИКАТ" ${this.filters.cookingRequired === 'ПОЛУФАБРИКАТ' ? 'selected' : ''}>Полуфабрикат</option>
                    <option value="ТРЕБУЕТ_ПРИГОТОВЛЕНИЯ" ${this.filters.cookingRequired === 'ТРЕБУЕТ_ПРИГОТОВЛЕНИЯ' ? 'selected' : ''}>Требует готовки</option>
                </select>
                
                <div class="flag-filters">
                    <label><input type="checkbox" value="ВЕГАН" ${this.filters.flags.includes('ВЕГАН') ? 'checked' : ''}> Веган</label>
                    <label><input type="checkbox" value="БЕЗ_ГЛЮТЕНА" ${this.filters.flags.includes('БЕЗ_ГЛЮТЕНА') ? 'checked' : ''}> Без глютена</label>
                    <label><input type="checkbox" value="БЕЗ_САХАРА" ${this.filters.flags.includes('БЕЗ_САХАРА') ? 'checked' : ''}> Без сахара</label>
                </div>
                
                <select id="products-sort">
                    <option value="name" ${this.filters.sortBy === 'name' ? 'selected' : ''}>По названию</option>
                    <option value="calories" ${this.filters.sortBy === 'calories' ? 'selected' : ''}>По калориям</option>
                    <option value="proteins" ${this.filters.sortBy === 'proteins' ? 'selected' : ''}>По белкам</option>
                    <option value="fats" ${this.filters.sortBy === 'fats' ? 'selected' : ''}>По жирам</option>
                    <option value="carbs" ${this.filters.sortBy === 'carbs' ? 'selected' : ''}>По углеводам</option>
                </select>
            </div>
            
            <div class="items-grid">
                ${this.products.map(product => this.renderCard(product)).join('')}
            </div>
        `;
        
        this.attachFilters();
        this.loadCardImages();
    },
    
    renderCard(product) {
        const flagsHtml = (product.flags || []).map(f => 
            `<span class="flag">${Utils.getFlagLabel(f)}</span>`
        ).join('');
        
        const validImages = Utils.getValidImages(product.photos);
        const firstPhoto = validImages.length > 0 ? validImages[0] : null;
        const photoCount = validImages.length;
        const photoIndicator = photoCount > 1 ? `<span class="photo-count">📷 ${photoCount}</span>` : '';
        
        const imageHtml = firstPhoto 
            ? `<div class="card__image" data-image-url="${this.escapeHtml(firstPhoto)}">
                <img src="" alt="${this.escapeHtml(product.name)}">
                ${photoIndicator}
            </div>`
            : `<div class="card__image" style="background:#f0f0f0; display:flex; align-items:center; justify-content:center; min-height:120px;">
                🖼️ Нет фото
            </div>`;
        
        const caloriesDisplay = product.calories.toFixed(2);
        const proteinsDisplay = product.proteins.toFixed(2);
        const fatsDisplay = product.fats.toFixed(2);
        const carbsDisplay = product.carbs.toFixed(2);
        
        return `
            <div class="card">
                ${imageHtml}
                <div class="card__title">${this.escapeHtml(product.name)}</div>
                <div class="card__info">🔥 ${caloriesDisplay} ккал/100г</div>
                <div class="card__info">🥩 ${proteinsDisplay}г | 🧈 ${fatsDisplay}г | 🍚 ${carbsDisplay}г</div>
                <div class="card__flags">${flagsHtml}</div>
                <div class="card__actions">
                    <button class="btn" onclick="ProductsModule.view(${product.id})">👁️ Просмотр</button>
                    <button class="btn btn-warning" onclick="ProductsModule.edit(${product.id})">✏️ Редактировать</button>
                    <button class="btn btn-danger" onclick="ProductsModule.delete(${product.id}, '${this.escapeHtml(product.name)}')">🗑️ Удалить</button>
                </div>
            </div>
        `;
    },
    
    loadCardImages() {
        const imageContainers = document.querySelectorAll('#products-view .card__image');
        imageContainers.forEach(container => {
            const imageUrl = container.dataset.imageUrl;
            if (imageUrl) {
                const img = container.querySelector('img');
                Utils.loadImage(imageUrl, (success) => {
                    if (success && img) {
                        img.src = imageUrl;
                    } else if (img) {
                        container.innerHTML = `<div style="width:100%; height:120px; background:#f0f0f0; display:flex; align-items:center; justify-content:center; border-radius:8px;">
                            ⚠️ Не загружено
                        </div>`;
                        Utils.showWarning(`Не удалось загрузить изображение для продукта`);
                    }
                });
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
        const searchInput = document.getElementById('products-search');
        const categorySelect = document.getElementById('products-category');
        const cookingSelect = document.getElementById('products-cooking');
        const sortSelect = document.getElementById('products-sort');
        const flagCheckboxes = document.querySelectorAll('#products-view .flag-filters input');
        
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
        
        if (cookingSelect) {
            cookingSelect.onchange = (e) => {
                this.filters.cookingRequired = e.target.value;
                this.applyFilters();
            };
        }
        
        if (sortSelect) {
            sortSelect.onchange = (e) => {
                this.filters.sortBy = e.target.value;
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
    
    attachEvents() {},
    
    async showForm(productId = null) {
        Utils.showModal('product-modal');
        document.getElementById('product-modal-title').textContent = productId ? 'Редактировать продукт' : 'Добавить продукт';
        
        if (productId) {
            const product = await API.get(`/products/${productId}`);
            this.fillForm(product);
        } else {
            this.clearForm();
        }
        
        const form = document.getElementById('product-form');
        form.onsubmit = async (e) => {
            e.preventDefault();
            await this.save(productId);
        };
    },
    
    fillForm(product) {
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-photos').value = (product.photos || []).join(',');
        document.getElementById('product-calories').value = product.calories;
        document.getElementById('product-proteins').value = product.proteins;
        document.getElementById('product-fats').value = product.fats;
        document.getElementById('product-carbs').value = product.carbs;
        document.getElementById('product-ingredients').value = product.ingredients || '';
        document.getElementById('product-category-select').value = product.category;
        document.getElementById('product-cooking-select').value = product.cookingRequired;
        
        const flags = product.flags || [];
        document.querySelectorAll('#product-form input[type="checkbox"]').forEach(cb => {
            cb.checked = flags.includes(cb.value);
        });
        
        if (product.photos && product.photos.length > 0) {
            product.photos.forEach(photo => {
                Utils.loadImage(photo, (success) => {
                    if (!success) {
                        Utils.showWarning(`Фото продукта "${product.name}" не загружается: ${photo}`);
                    }
                });
            });
        }
    },
    
    clearForm() {
        document.getElementById('product-id').value = '';
        document.getElementById('product-name').value = '';
        document.getElementById('product-photos').value = '';
        document.getElementById('product-calories').value = '';
        document.getElementById('product-proteins').value = '';
        document.getElementById('product-fats').value = '';
        document.getElementById('product-carbs').value = '';
        document.getElementById('product-ingredients').value = '';
        document.getElementById('product-category-select').value = 'ОВОЩИ';
        document.getElementById('product-cooking-select').value = 'ГОТОВЫЙ_К_УПОТРЕБЛЕНИЮ';
        
        document.querySelectorAll('#product-form input[type="checkbox"]').forEach(cb => {
            cb.checked = false;
        });
    },
    
    async save(productId) {
        const photosStr = document.getElementById('product-photos').value;
        const photos = photosStr ? photosStr.split(',').map(p => p.trim()).filter(p => p) : [];

        let hasInvalidPhoto = false;
        for (const photo of photos) {
            const isValid = await this.checkImage(photo);
            if (!isValid) {
                Utils.showWarning(`Фото "${photo}" не загружается, но продукт будет сохранён`);
                hasInvalidPhoto = true;
            }
        }
        
        const data = {
            name: document.getElementById('product-name').value,
            photos: photos,
            calories: parseFloat(document.getElementById('product-calories').value),
            proteins: parseFloat(document.getElementById('product-proteins').value),
            fats: parseFloat(document.getElementById('product-fats').value),
            carbs: parseFloat(document.getElementById('product-carbs').value),
            ingredients: document.getElementById('product-ingredients').value,
            category: document.getElementById('product-category-select').value,
            cookingRequired: document.getElementById('product-cooking-select').value,
            flags: Array.from(document.querySelectorAll('#product-form input[type="checkbox"]:checked')).map(cb => cb.value)
        };
        
        try {
            if (productId) {
                await API.put(`/products/${productId}`, data);
                Utils.showSuccess('Продукт обновлён');
            } else {
                await API.post('/products', data);
                Utils.showSuccess('Продукт создан');
            }
            Utils.hideModal('product-modal');
            await this.load();
            this.render();
        } catch (error) {
            Utils.showError(error.message);
        }
    },
    
    checkImage(url) {
        return new Promise((resolve) => {
            Utils.loadImage(url, resolve);
        });
    },
    
    async view(id) {
        const product = await API.get(`/products/${id}`);
        
        let imageHtml = '';
        const firstPhoto = Utils.getFirstValidImage(product.photos);
        
        if (firstPhoto) {
            await new Promise((resolve) => {
                Utils.loadImage(firstPhoto, (success) => {
                    if (success) {
                        imageHtml = `<img src="${firstPhoto}" alt="${this.escapeHtml(product.name)}" style="max-width:100%; max-height:300px; border-radius:8px; margin-bottom:15px;">`;
                    } else {
                        imageHtml = `<div style="background:#f0f0f0; padding:40px; text-align:center; border-radius:8px; margin-bottom:15px;">⚠️ Изображение не загрузилось</div>`;
                        Utils.showWarning(`Не удалось загрузить фото продукта "${product.name}"`);
                    }
                    resolve();
                });
            });
        } else {
            imageHtml = `<div style="background:#f0f0f0; padding:40px; text-align:center; border-radius:8px; margin-bottom:15px;">🖼️ Нет фото</div>`;
        }
        
        const caloriesDisplay = product.calories.toFixed(2);
        const proteinsDisplay = product.proteins.toFixed(2);
        const fatsDisplay = product.fats.toFixed(2);
        const carbsDisplay = product.carbs.toFixed(2);
        
        const content = document.getElementById('view-content');
        content.innerHTML = `
            ${imageHtml}
            <h2>${this.escapeHtml(product.name)}</h2>
            <p><strong>Калории:</strong> ${caloriesDisplay} ккал/100г</p>
            <p><strong>БЖУ:</strong> ${proteinsDisplay}г / ${fatsDisplay}г / ${carbsDisplay}г</p>
            <p><strong>Состав:</strong> ${product.ingredients || '—'}</p>
            <p><strong>Категория:</strong> ${product.category}</p>
            <p><strong>Готовка:</strong> ${product.cookingRequired}</p>
            <p><strong>Флаги:</strong> ${(product.flags || []).map(f => Utils.getFlagLabel(f)).join(', ') || '—'}</p>
            <p><strong>Создан:</strong> ${Utils.formatDate(product.createdAt)}</p>
            <p><strong>Изменён:</strong> ${Utils.formatDate(product.updatedAt)}</p>
        `;
        Utils.showModal('view-modal');
    },
    
    async edit(id) {
        await this.showForm(id);
    },
    
    async delete(id, name) {
        if (!Utils.confirm(`Удалить продукт "${name}"?`)) return;
        
        try {
            await API.delete(`/products/${id}`);
            Utils.showSuccess('Продукт удалён');
            await this.load();
            this.render();
        } catch (error) {
            Utils.showError(error.message);
        }
    }
};