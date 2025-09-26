// Main Application JavaScript
class ShopEaseApp {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeComponents();
        this.loadUserData();
    }

    setupEventListeners() {
        // Mobile menu toggle
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        
        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileMenu.classList.toggle('show');
            });

            // Close mobile menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!mobileMenuBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
                    mobileMenu.classList.remove('show');
                }
            });
        }

        // Search functionality
        this.setupSearch();

        // Newsletter subscription
        this.setupNewsletter();

        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    setupSearch() {
        const searchForms = document.querySelectorAll('.search-form');
        
        searchForms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const searchInput = form.querySelector('input[type="text"]');
                const query = searchInput.value.trim();
                
                if (query) {
                    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
                }
            });
        });
    }

    setupNewsletter() {
        const newsletterForm = document.getElementById('newsletterForm');
        
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('newsletterEmail').value;
                
                if (this.validateEmail(email)) {
                    this.showToast('Thank you for subscribing!', 'success');
                    newsletterForm.reset();
                } else {
                    this.showToast('Please enter a valid email address', 'error');
                }
            });
        }
    }

    initializeComponents() {
        // Initialize cart count
        this.updateCartCount();
        
        // Initialize user authentication state
        this.updateAuthState();
    }

    loadUserData() {
        // Load user data from localStorage
        const userData = localStorage.getItem('userData');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                this.currentUser = user;
                this.updateAuthState();
            } catch (error) {
                console.error('Error parsing user data:', error);
                localStorage.removeItem('userData');
            }
        }
    }

    updateAuthState() {
        const isLoggedIn = !!this.currentUser;
        
        // Update navigation links
        const loginLinks = document.querySelectorAll('#loginLink, #mobileLoginLink');
        const profileLinks = document.querySelectorAll('#profileLink, #mobileProfileLink');
        const logoutBtns = document.querySelectorAll('#logoutBtn, #mobileLogoutBtn');
        
        loginLinks.forEach(link => {
            link.style.display = isLoggedIn ? 'none' : 'block';
        });
        
        profileLinks.forEach(link => {
            link.style.display = isLoggedIn ? 'block' : 'none';
        });
        
        logoutBtns.forEach(btn => {
            btn.style.display = isLoggedIn ? 'block' : 'none';
        });

        // Update user name in profile links if available
        if (isLoggedIn && this.currentUser) {
            profileLinks.forEach(link => {
                link.textContent = this.currentUser.firstName || 'Profile';
            });
        }
    }

    updateCartCount() {
        const cart = this.getCart();
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        
        const cartCounts = document.querySelectorAll('.cart-count, #cartCount, #mobileCartCount');
        cartCounts.forEach(element => {
            element.textContent = count;
        });
    }

    getCart() {
        const cart = localStorage.getItem('cart');
        return cart ? JSON.parse(cart) : [];
    }

    saveCart(cart) {
        localStorage.setItem('cart', JSON.stringify(cart));
        this.updateCartCount();
    }

    addToCart(product, quantity = 1) {
        const cart = this.getCart();
        const existingItem = cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: quantity
            });
        }
        
        this.saveCart(cart);
        this.showToast('Item added to cart!', 'success');
    }

    removeFromCart(productId) {
        const cart = this.getCart();
        const updatedCart = cart.filter(item => item.id !== productId);
        this.saveCart(updatedCart);
        this.showToast('Item removed from cart', 'success');
    }

    updateCartQuantity(productId, quantity) {
        const cart = this.getCart();
        const item = cart.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveCart(cart);
            }
        }
    }

    clearCart() {
        this.saveCart([]);
        this.showToast('Cart cleared', 'success');
    }

    getCartTotal() {
        const cart = this.getCart();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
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

    // Utility methods
    formatPrice(price) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(new Date(date));
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ShopEaseApp();
});

// Sample product data
window.sampleProducts = [
    {
        id: 1,
        name: "Wireless Bluetooth Headphones",
        description: "High-quality wireless headphones with noise cancellation and 30-hour battery life.",
        price: 199.99,
        originalPrice: 249.99,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        images: [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "https://images.unsplash.com/photo-1484704849700-f032a568e944?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        category: "electronics",
        brand: "TechSound",
        rating: 4.5,
        reviews: 128,
        stock: 25,
        badge: "Best Seller"
    },
    {
        id: 2,
        name: "Smart Fitness Watch",
        description: "Advanced fitness tracking with heart rate monitor, GPS, and water resistance.",
        price: 299.99,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        images: [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        category: "electronics",
        brand: "FitTech",
        rating: 4.3,
        reviews: 89,
        stock: 15,
        badge: "New"
    },
    {
        id: 3,
        name: "Organic Cotton T-Shirt",
        description: "Comfortable and sustainable organic cotton t-shirt in various colors.",
        price: 29.99,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        images: [
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        category: "clothing",
        brand: "EcoWear",
        rating: 4.7,
        reviews: 203,
        stock: 50,
        sizes: ["S", "M", "L", "XL"],
        colors: ["Black", "White", "Navy", "Gray"]
    },
    {
        id: 4,
        name: "Ceramic Coffee Mug Set",
        description: "Set of 4 handcrafted ceramic coffee mugs with unique designs.",
        price: 49.99,
        image: "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        images: [
            "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        category: "home",
        brand: "Artisan Home",
        rating: 4.6,
        reviews: 67,
        stock: 30
    },
    {
        id: 5,
        name: "Yoga Mat Premium",
        description: "Non-slip yoga mat with extra cushioning and carrying strap included.",
        price: 79.99,
        image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        images: [
            "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        category: "sports",
        brand: "ZenFit",
        rating: 4.4,
        reviews: 156,
        stock: 20
    },
    {
        id: 6,
        name: "Programming Book Collection",
        description: "Complete set of modern programming books covering JavaScript, Python, and React.",
        price: 149.99,
        image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        images: [
            "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        category: "books",
        brand: "TechBooks",
        rating: 4.8,
        reviews: 94,
        stock: 12
    },
    {
        id: 7,
        name: "Skincare Essentials Kit",
        description: "Complete skincare routine with cleanser, moisturizer, and serum.",
        price: 89.99,
        image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        images: [
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        category: "beauty",
        brand: "GlowCare",
        rating: 4.5,
        reviews: 178,
        stock: 35
    },
    {
        id: 8,
        name: "Educational Building Blocks",
        description: "STEM learning toy with 200+ pieces for creative construction.",
        price: 59.99,
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        images: [
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
        ],
        category: "toys",
        brand: "LearnPlay",
        rating: 4.9,
        reviews: 245,
        stock: 18
    }
];
