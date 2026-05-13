window.Utils = {
    formatDate(dateString) {
        if (!dateString) return '—';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('ru-RU');
        } catch (e) {
            return dateString;
        }
    },
    
    getFlagLabel(flag) {
        const labels = {
            'ВЕГАН': '🌱 Веган',
            'БЕЗ_ГЛЮТЕНА': '🚫 Глютен',
            'БЕЗ_САХАРА': '🚫 Сахар'
        };
        return labels[flag] || flag;
    },
    
    getImageUrl(url) {
        if (!url || url.trim() === '') return null;
        return url.trim();
    },
    
    loadImage(url, callback) {
        if (!url) {
            if (callback) callback(false);
            return false;
        }
        
        const img = new Image();
        img.onload = () => {
            if (callback) callback(true);
        };
        img.onerror = () => {
            console.warn(`Не удалось загрузить изображение: ${url}`);
            if (callback) callback(false);
        };
        img.src = url;
        return true;
    },
    
    getFirstValidImage(photos) {
        if (!photos || !Array.isArray(photos)) return null;
        const validPhotos = photos.filter(photo => photo && photo.trim() !== '');
        return validPhotos.length > 0 ? validPhotos[0] : null;
    },
    
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.style.display = 'block';
        else console.error('Modal not found:', modalId);
    },
    
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.style.display = 'none';
    },
    
    showError(message) {
        console.error('Error:', message);
        alert('❌ Ошибка: ' + message);
    },
    
    showWarning(message) {
        console.warn('Warning:', message);
        alert('⚠️ Предупреждение: ' + message);
    },
    
    showSuccess(message) {
        alert('✅ ' + message);
    },
    
    confirm(message) {
        return confirm(message);
    },
    getValidImages(photos) {
        if (!photos || !Array.isArray(photos)) return [];
        return photos.filter(photo => photo && photo.trim() !== '');
    },
};