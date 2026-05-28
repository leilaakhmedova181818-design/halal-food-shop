// ============================================================
// script.js — Логика корзины с сохранением в localStorage
// ============================================================

// Ключ для хранения корзины в localStorage
const CART_KEY = 'halal_cart';

// -------------------------------------------------------
// Вспомогательные функции работы с localStorage
// -------------------------------------------------------

/** Получить корзину из localStorage (возвращает массив объектов) */
function getCart() {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : [];
}

/** Сохранить корзину в localStorage */
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// -------------------------------------------------------
// Функции управления корзиной
// -------------------------------------------------------

/**
 * Добавить товар в корзину.
 * @param {string} id       — уникальный идентификатор товара
 * @param {string} name     — название товара
 * @param {number} price    — цена товара
 * @param {string} image    — путь к изображению
 */
function addToCart(id, name, price, image) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        // Если товар уже есть — увеличить количество
        existingItem.quantity += 1;
    } else {
        // Добавить новый товар с количеством 1
        cart.push({ id, name, price, image, quantity: 1 });
    }

    saveCart(cart);
    updateCartCounter();
    showAddedMessage(name);
}

/**
 * Изменить количество товара в корзине.
 * @param {string} id    — идентификатор товара
 * @param {number} delta — изменение количества (+1 или -1)
 */
function changeQuantity(id, delta) {
    const cart = getCart();
    const item = cart.find(item => item.id === id);

    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            // Если количество стало 0 — удалить товар
            removeFromCart(id);
            return;
        }
    }

    saveCart(cart);
    renderCart();
}

/**
 * Удалить товар из корзины по ID.
 * @param {string} id — идентификатор товара
 */
function removeFromCart(id) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== id);
    saveCart(cart);
    renderCart();
    updateCartCounter();
}

/** Полностью очистить корзину */
function clearCart() {
    localStorage.removeItem(CART_KEY);
    renderCart();
    updateCartCounter();
}

// -------------------------------------------------------
// Функции отображения
// -------------------------------------------------------

/**
 * Обновить счётчик товаров в иконке корзины на всех страницах.
 */
function updateCartCounter() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const counters = document.querySelectorAll('.cart-counter');
    counters.forEach(counter => {
        counter.textContent = totalItems;
        counter.style.display = totalItems > 0 ? 'inline-block' : 'none';
    });
}

/**
 * Показать короткое уведомление «Товар добавлен в корзину».
 * @param {string} name — название добавленного товара
 */
function showAddedMessage(name) {
    // Удалить предыдущее уведомление, если оно есть
    const old = document.getElementById('cart-toast');
    if (old) old.remove();

    const toast = document.createElement('div');
    toast.id = 'cart-toast';
    toast.className = 'cart-toast';
    toast.textContent = `«${name}» добавлен в корзину!`;
    document.body.appendChild(toast);

    // Автоматически убрать через 2.5 секунды
    setTimeout(() => toast.remove(), 2500);
}

/**
 * Отрисовать содержимое корзины на странице cart.html.
 * Вызывается при каждом изменении корзины.
 */
function renderCart() {
    const container = document.getElementById('cart-container');
    if (!container) return; // Функция нужна только на странице cart.html

    const cart = getCart();
    updateCartCounter();

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <p>Корзина пуста.</p>
                <a href="catalog.html" class="btn-primary">Перейти в каталог</a>
            </div>`;
        document.getElementById('cart-total-section').style.display = 'none';
        return;
    }

    // Посчитать итоговую сумму
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Сгенерировать HTML для каждого товара
    const itemsHTML = cart.map(item => `
        <div class="cart-item" id="cart-item-${item.id}">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <p class="cart-item-name">${item.name}</p>
                <p class="cart-item-price">${item.price} ₽</p>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" onclick="changeQuantity('${item.id}', -1)">−</button>
                <span class="qty-value">${item.quantity}</span>
                <button class="qty-btn" onclick="changeQuantity('${item.id}', 1)">+</button>
            </div>
            <p class="cart-item-subtotal">${item.price * item.quantity} ₽</p>
            <button class="btn-remove" onclick="removeFromCart('${item.id}')">✕</button>
        </div>
    `).join('');

    container.innerHTML = itemsHTML;

    // Обновить итоговую сумму
    document.getElementById('cart-total').textContent = `${total} ₽`;
    document.getElementById('cart-total-section').style.display = 'block';
}

// -------------------------------------------------------
// Инициализация при загрузке страницы
// -------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    updateCartCounter(); // Обновить счётчик на любой странице
    renderCart();        // Отрисовать корзину (только на cart.html)
});
