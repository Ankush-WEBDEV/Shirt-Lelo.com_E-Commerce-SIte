// Add to top
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Update header
function updateHeader() {
    const actions = document.querySelector('.header-actions');
    const existingUser = actions.querySelector('.user-menu');
    if (existingUser) existingUser.remove();

    if (currentUser) {
        const menu = document.createElement('div');
        menu.className = 'user-menu';
        menu.style.cssText = 'position:relative; display:inline-block; margin-left:1rem;';
        menu.innerHTML = `
            <button style="background:none; border:none; font-size:1.5rem; cursor:pointer; color:var(--dark);" aria-label="User menu">
                <i class="fas fa-user"></i>
            </button>
            <div style="display:none; position:absolute; right:0; background:white; min-width:180px; box-shadow:var(--shadow); border-radius:4px; z-index:100; top:100%;">
                <a href="profile.html" style="display:block; padding:.75rem 1rem; text-decoration:none; color:var(--dark);">Profile</a>
                <a href="#" id="logoutLink" style="display:block; padding:.75rem 1rem; text-decoration:none; color:var(--accent);">Logout</a>
            </div>
        `;
        actions.appendChild(menu);

        const btn = menu.querySelector('button');
        const dropdown = menu.querySelector('div');
        btn.addEventListener('click', () => dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block');
        menu.querySelector('#logoutLink').addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            localStorage.removeItem('rememberUser');
            location.reload();
        });
    } else {
        const loginBtn = document.createElement('a');
        loginBtn.href = 'login.html';
        loginBtn.className = 'btn';
        loginBtn.textContent = 'Login';
        loginBtn.style.marginLeft = '1rem';
        actions.appendChild(loginBtn);
    }
}
//call in init 
updateHeader();

// Product data
const products = [
    { id: 1, name: "Classic White Shirt", price: 1299, image: "https://www.shirtsleeves.net/images/olsen-classic-white-shirt-p35015-207609_image.jpg", category: "formal" },
    { id: 2, name: "Navy Blue Formal Shirt", price: 1499, image: "https://www.lerevecraze.com/wp-content/uploads/2023/03/db95779a-38cc-41be-839d-a0d14dff5f14.jpg", category: "formal" },
    { id: 3, name: "Checked Casual Shirt", price: 1199, image: "https://tse4.mm.bing.net/th/id/OIP.TSqsF-EBj__lLr-R81JKCwHaLH?rs=1&pid=ImgDetMain&o=7&rm=3", category: "casual" },
    { id: 4, name: "Black Slim Fit Shirt", price: 1399, image: "https://handcmediastorage.blob.core.windows.net/productimages/SE/SEPMA220-A01-128501-800px-1040px.jpg", category: "formal" },
    { id: 5, name: "Pink Linen Shirt", price: 1599, image: "https://assets.superbalistcdn.co.za/filters:quality(75):format(jpg)/2943360/original.jpg", category: "casual" },
    { id: 6, name: "Denim Shirt", price: 1699, image: "https://levi.in/cdn/shop/files/182590045_01_Styleshot.jpg?v=1758711917", category: "casual" },
    { id: 7, name: "Linen Olive Shirt", price: 3699, image: "https://celio.in/cdn/shop/files/GATALIN1_KAKI_1_fd580842-a8b8-4989-afbd-50c30900a80c.jpg?v=1754321812&width=493", category: "casual" },
    { id: 8, name: "Solid Formal Mehroon Shirt", price: 1999, image: "https://www.hancockfashion.com/cdn/shop/files/1_4ef1d4cd-6c10-45d6-9a1f-8c4455e36d91.jpg?v=1734411546", category: "casual" },
    { id: 9, name: "Men's Solid Regular Fit Linen Shirt", price: 2599, image: "https://levi.in/cdn/shop/files/245770161_02_Front.jpg?v=1694780961", category: "casual" },
];

// Cart
let cart = [];
const cartIcon = document.getElementById('cartIcon');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const productsGrid = document.getElementById('productsGrid');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');
const contactForm = document.getElementById('contactForm');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    displayProducts();
    updateCartCount();
    setupEventListeners();
    setupSmoothScrolling();
    loadCart(); // if using localStorage
});

function setupEventListeners() {
    mobileMenuBtn.addEventListener('click', () => {
        const isExpanded = mainNav.classList.toggle('active');
        mobileMenuBtn.setAttribute('aria-expanded', isExpanded);
    });

    cartIcon.addEventListener('click', openCart);
    closeCart.addEventListener('click', closeCartModal);
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCartModal();
    });

    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', () => mainNav.classList.remove('active'));
    });

    if (contactForm) contactForm.addEventListener('submit', handleContactForm);
}

function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

function displayProducts() {
    productsGrid.innerHTML = '';
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">₹${product.price.toLocaleString()}</div>
                <button class="add-to-cart" data-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i> Add to Cart
                </button>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
    document.querySelectorAll('.add-to-cart').forEach(btn => btn.addEventListener('click', addToCart));
}

function addToCart(e) {
    const btn = e.target.closest('.add-to-cart');
    const id = parseInt(btn.getAttribute('data-id'));
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });

    updateCartCount();
    showCartNotification();
    saveCart();
}

function updateCartCount() {
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('.cart-count').textContent = total;
}

function showCartNotification() {
    const notif = document.createElement('div');
    notif.textContent = 'Item added to cart!';
    notif.style.cssText = 'position:fixed;bottom:20px;right:20px;background:var(--primary);color:white;padding:10px 20px;border-radius:4px;z-index:1001;box-shadow:0 4px 12px rgba(0,0,0,0.15);transition:var(--transition);';
    document.body.appendChild(notif);
    setTimeout(() => {
        notif.style.opacity = '0';
        notif.style.transform = 'translateY(20px)';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

function displayCartItems() {
    cartItems.innerHTML = cart.length === 0 ? `
        <div class="empty-cart">
            <i class="fas fa-shopping-cart"></i>
            <p>Your cart is empty</p>
        </div>` : '';

    cart.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-image"><img src="${item.image}" alt="${item.name}"></div>
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toLocaleString()}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn increase" data-id="${item.id}">+</button>
                </div>
                <button class="remove-item" data-id="${item.id}">Remove</button>
            </div>
        `;
        cartItems.appendChild(div);
    });

    document.querySelectorAll('.decrease').forEach(btn => btn.addEventListener('click', decreaseQuantity));
    document.querySelectorAll('.increase').forEach(btn => btn.addEventListener('click', increaseQuantity));
    document.querySelectorAll('.remove-item').forEach(btn => btn.addEventListener('click', removeItem));
    updateCartTotal();
}

function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartTotal.textContent = `₹${total.toLocaleString()}`;
}

function decreaseQuantity(e) { updateQuantity(e, -1); }
function increaseQuantity(e) { updateQuantity(e, 1); }

function updateQuantity(e, change) {
    const id = parseInt(e.target.getAttribute('data-id'));
    const item = cart.find(i => i.id === id);
    item.quantity += change;
    if (item.quantity <= 0) cart = cart.filter(i => i.id !== id);
    updateCartCount();
    displayCartItems();
    saveCart();
}

function removeItem(e) {
    const id = parseInt(e.target.getAttribute('data-id'));
    cart = cart.filter(i => i.id !== id);
    updateCartCount();
    displayCartItems();
    saveCart();
}

function openCart() {
    cartModal.style.display = 'block';
    setTimeout(() => cartModal.classList.add('active'), 10);
    displayCartItems();
}
// In script.js → inside openCart()
document.querySelector('.checkout-btn').onclick = () => {
    window.location.href = 'checkout.html';
};

function closeCartModal() {
    cartModal.classList.remove('active');
    setTimeout(() => cartModal.style.display = 'none', 300);
}

function handleContactForm(e) {
    e.preventDefault();
    alert('Thank you for your message! We will get back to you soon.');
    e.target.reset();
}

// localStorage
function saveCart() {
    localStorage.setItem('shirtLeloCart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('shirtLeloCart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartCount();
    }
}
