document.addEventListener('DOMContentLoaded', async () => {
    await initApp();
});

async function initApp() {

    await ProductsModule.init();
    await DishesModule.init();

    attachNavigation();
    
    attachModalClose();
}

function attachNavigation() {
    const navBtns = document.querySelectorAll('.nav__btn');
    const views = document.querySelectorAll('.view');
    
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.dataset.tab;
            
            navBtns.forEach(b => b.classList.remove('active'));
            views.forEach(v => v.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(`${tabName}-view`).classList.add('active');
        });
    });
}

function attachModalClose() {
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.close');
    
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modals.forEach(modal => modal.style.display = 'none');
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

window.showProductForm = () => ProductsModule.showForm();
window.showDishForm = () => DishesModule.showForm();
window.closeProductModal = () => Utils.hideModal('product-modal');
window.closeDishModal = () => Utils.hideModal('dish-modal');
window.closeViewModal = () => Utils.hideModal('view-modal');
window.addCompositionItem = () => DishesModule.addCompositionItem();
window.removeCompositionItem = (btn) => btn.parentElement.remove();