// Cart Management JavaScript
class CartManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadCart();
        this.renderCart();
    }

    setupEventListeners() {
        // Add to cart buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-add-to-cart]') || e.target.closest('[data-add-to-cart]')) {
                e.preventDefault();
                const button = e.target.closest('[data-add-to-cart]');
                const productId = parseInt(button.dataset.productId);
                const quantity = parseInt(button.dataset.quantity) || 1;
                this.addToCart(productId, quantity);
            }
        });

        // Remove from cart buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-remove-from-cart]') || e.target.closest('[data-remove-from-cart]')) {
                e.preventDefault();
                const button = e.target.closest('[data-remove-from-cart]');
                const productId = parseInt(button.dataset.productId);
                this.removeFromCart(productId);
            }
        });

        // Update quantity buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-update-quantity]')) {
                e.preventDefault();
                const button = e.target;
                const productId = parseInt(button.dataset.productId);
                const action = button.dataset.action;
                this.updateQuantity(productId, action);
            }
        });

        // Quantity input changes
        document.addEventListener('change', (e) => {
            if (e.target.matches('[data-quantity-input]')) {
                const input = e.target;
                const productId = parseInt(input.dataset.productId);
                const quantity = parseInt(input.value);
                this.setQuantity(productId, quantity);
            }
        });

        // Clear cart button
        const clearCartBtn = document.getElementById('clearCartBtn');
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', () => {
                this.clearCart();
            });
        }

        // Checkout button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.proceedToCheckout();
            });
        }
    }

    getCart() {
        const cart = localStorage.getItem('cart');
        return cart ? JSON.parse(cart) : [];
    }

    saveCart(cart) {
        localStorage.setItem('cart', JSON.stringify(cart));
        this.updateCartCount();
    }

    addToCart(productId, quantity = 1) {
        const products = window.sampleProducts || [];
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            this.showToast('Product not found', 'error');
            return;
        }

        const cart = this.getCart();
        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: quantity,
                maxStock: product.stock || 10
            });
        }

        this.saveCart(cart);
        this.renderCart();
        this.showToast(`${product.name} added to cart!`, 'success');
    }

    removeFromCart(productId) {
        const cart = this.getCart();
        const updatedCart = cart.filter(item => item.id !== productId);
        this.saveCart(updatedCart);
        this.renderCart();
        this.showToast('Item removed from cart', 'success');
    }

    updateQuantity(productId, action) {
        const cart = this.getCart();
        const item = cart.find(item => item.id === productId);
        
        if (!item) return;

        if (action === 'increase') {
            if (item.quantity < item.maxStock) {
                item.quantity++;
            } else {
                this.showToast('Maximum stock reached', 'warning');
                return;
            }
        } else if (action === 'decrease') {
            if (item.quantity > 1) {
                item.quantity--;
            } else {
                this.removeFromCart(productId);
                return;
            }
        }

        this.saveCart(cart);
        this.renderCart();
    }

    setQuantity(productId, quantity) {
        if (quantity < 1) {
            this.removeFromCart(productId);
            return;
        }

        const cart = this.getCart();
        const item = cart.find(item => item.id === productId);
        
        if (item) {
            if (quantity > item.maxStock) {
                this.showToast(`Maximum stock is ${item.maxStock}`, 'warning');
                quantity = item.maxStock;
            }
            item.quantity = quantity;
            this.saveCart(cart);
            this.renderCart();
        }
    }

    clearCart() {
        if (confirm('Are you sure you want to clear your cart?')) {
            this.saveCart([]);
            this.renderCart();
            this.showToast('Cart cleared', 'success');
        }
    }

    proceedToCheckout() {
        const cart = this.getCart();
        if (cart.length === 0) {
            this.showToast('Your cart is empty', 'warning');
            return;
        }

        // Check if user is logged in
        const userData = localStorage.getItem('userData');
        if (!userData) {
            this.showToast('Please log in to proceed to checkout', 'warning');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }

        // For demo purposes, simulate checkout
        this.showToast('Redirecting to checkout...', 'info');
        setTimeout(() => {
            // In a real app, this would redirect to a checkout page
            alert('Checkout functionality would be implemented here!');
        }, 1500);
    }

    renderCart() {
        const cart = this.getCart();
        const cartItemsList = document.getElementById('cartItemsList');
        const emptyCart = document.getElementById('emptyCart');
        const cartContent = document.getElementById('cartContent');

        if (cart.length === 0) {
            if (emptyCart) emptyCart.style.display = 'block';
            if (cartContent) cartContent.style.display = 'none';
            return;
        }

        if (emptyCart) emptyCart.style.display = 'none';
        if (cartContent) cartContent.style.display = 'block';

        if (cartItemsList) {
            cartItemsList.innerHTML = cart.map(item => `
                <div class="cart-item" data-product-id="${item.id}">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p class="cart-item-price">${this.formatPrice(item.price)}</p>
                        <div class="cart-item-actions">
                            <div class="quantity-selector">
                                <button class="quantity-btn" data-update-quantity data-product-id="${item.id}" data-action="decrease">-</button>
                                <input type="number" class="quantity-input" data-quantity-input data-product-id="${item.id}" value="${item.quantity}" min="1" max="${item.maxStock}">
                                <button class="quantity-btn" data-update-quantity data-product-id="${item.id}" data-action="increase">+</button>
                            </div>
                            <button class="remove-btn" data-remove-from-cart data-product-id="${item.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    <div class="cart-item-total">
                        <span>${this.formatPrice(item.price * item.quantity)}</span>
                    </div>
                </div>
            `).join('');
        }

        this.updateOrderSummary();
    }

    updateOrderSummary() {
        const cart = this.getCart();
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const tax = subtotal * 0.08; // 8% tax
        const total = subtotal + tax;

        const subtotalEl = document.getElementById('subtotal');
        const taxEl = document.getElementById('tax');
        const totalEl = document.getElementById('total');

        if (subtotalEl) subtotalEl.textContent = this.formatPrice(subtotal);
        if (taxEl) taxEl.textContent = this.formatPrice(tax);
        if (totalEl) totalEl.textContent = this.formatPrice(total);
    }

    updateCartCount() {
        const cart = this.getCart();
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        
        const cartCounts = document.querySelectorAll('.cart-count, #cartCount, #mobileCartCount');
        cartCounts.forEach(element => {
            element.textContent = count;
        });
    }

    formatPrice(price) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    }

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        if (!toast) return;

        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize cart manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('cart.html') || 
        document.querySelector('[data-add-to-cart]') || 
        document.getElementById('cartItemsList')) {
        window.cartManager = new CartManager();
    }
});
