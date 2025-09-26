// Products Management JavaScript
class ProductsManager {
    constructor() {
        this.products = window.sampleProducts || [];
        this.filteredProducts = [...this.products];
        this.currentPage = 1;
        this.productsPerPage = 12;
        this.currentView = 'grid';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadProducts();
        this.setupFilters();
    }

    setupEventListeners() {
        // Search functionality
        const searchInputs = document.querySelectorAll('#searchInput, #mobileSearchInput, #filterSearch');
        searchInputs.forEach(input => {
            input.addEventListener('input', this.debounce((e) => {
                this.handleSearch(e.target.value);
            }, 300));
        });

        // Filter controls
        const filterCategory = document.getElementById('filterCategory');
        if (filterCategory) {
            filterCategory.addEventListener('change', () => {
                this.applyFilters();
            });
        }

        const priceRange = document.getElementById('priceRange');
        if (priceRange) {
            priceRange.addEventListener('input', () => {
                this.updatePriceDisplay();
                this.applyFilters();
            });
        }

        const sortBy = document.getElementById('sortBy');
        if (sortBy) {
            sortBy.addEventListener('change', () => {
                this.applyFilters();
            });
        }

        // Clear filters
        const clearFiltersBtn = document.getElementById('clearFilters');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                this.clearFilters();
            });
        }

        // View toggle
        const viewBtns = document.querySelectorAll('.view-btn');
        viewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.toggleView(btn.dataset.view);
            });
        });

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

        // Wishlist buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-wishlist]') || e.target.closest('[data-wishlist]')) {
                e.preventDefault();
                const button = e.target.closest('[data-wishlist]');
                const productId = parseInt(button.dataset.productId);
                this.toggleWishlist(productId);
            }
        });

        // Product card clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.product-card') && !e.target.closest('[data-add-to-cart]') && !e.target.closest('[data-wishlist]')) {
                const productCard = e.target.closest('.product-card');
                const productId = parseInt(productCard.dataset.productId);
                this.viewProduct(productId);
            }
        });
    }

    setupFilters() {
        // Initialize price range display
        this.updatePriceDisplay();

        // Load URL parameters
        this.loadURLParameters();
    }

    loadURLParameters() {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Search parameter
        const search = urlParams.get('search');
        if (search) {
            const searchInputs = document.querySelectorAll('#searchInput, #mobileSearchInput, #filterSearch');
            searchInputs.forEach(input => {
                input.value = search;
            });
            this.handleSearch(search);
        }

        // Category parameter
        const category = urlParams.get('category');
        if (category) {
            const categorySelect = document.getElementById('filterCategory');
            if (categorySelect) {
                categorySelect.value = category;
                this.applyFilters();
            }
        }
    }

    loadProducts() {
        this.renderProducts();
        this.updateResultsCount();
        this.renderPagination();
    }

    handleSearch(query) {
        this.currentPage = 1;
        this.applyFilters();
    }

    applyFilters() {
        const searchQuery = document.getElementById('filterSearch')?.value.toLowerCase() || '';
        const category = document.getElementById('filterCategory')?.value || '';
        const maxPrice = parseFloat(document.getElementById('priceRange')?.value) || 1000;
        const sortBy = document.getElementById('sortBy')?.value || 'name';

        // Filter products
        this.filteredProducts = this.products.filter(product => {
            const matchesSearch = !searchQuery || 
                product.name.toLowerCase().includes(searchQuery) ||
                product.description.toLowerCase().includes(searchQuery) ||
                product.brand.toLowerCase().includes(searchQuery);

            const matchesCategory = !category || product.category === category;
            const matchesPrice = product.price <= maxPrice;

            return matchesSearch && matchesCategory && matchesPrice;
        });

        // Sort products
        this.sortProducts(sortBy);

        // Update display
        this.renderProducts();
        this.updateResultsCount();
        this.renderPagination();
    }

    sortProducts(sortBy) {
        this.filteredProducts.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case '-name':
                    return b.name.localeCompare(a.name);
                case 'price':
                    return a.price - b.price;
                case '-price':
                    return b.price - a.price;
                case 'rating':
                    return a.rating - b.rating;
                case '-rating':
                    return b.rating - a.rating;
                case 'created':
                    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
                case '-created':
                    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
                default:
                    return 0;
            }
        });
    }

    clearFilters() {
        // Reset form elements
        const searchInput = document.getElementById('filterSearch');
        const categorySelect = document.getElementById('filterCategory');
        const priceRange = document.getElementById('priceRange');
        const sortSelect = document.getElementById('sortBy');

        if (searchInput) searchInput.value = '';
        if (categorySelect) categorySelect.value = '';
        if (priceRange) priceRange.value = 1000;
        if (sortSelect) sortSelect.value = 'name';

        this.updatePriceDisplay();
        this.applyFilters();
    }

    updatePriceDisplay() {
        const priceRange = document.getElementById('priceRange');
        const maxPriceEl = document.getElementById('maxPrice');
        
        if (priceRange && maxPriceEl) {
            maxPriceEl.textContent = `$${priceRange.value}`;
        }
    }

    toggleView(view) {
        this.currentView = view;
        
        // Update button states
        const viewBtns = document.querySelectorAll('.view-btn');
        viewBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        // Update products grid class
        const productsGrid = document.getElementById('productsGrid');
        if (productsGrid) {
            productsGrid.className = `products-grid ${view}`;
        }

        this.renderProducts();
    }

    renderProducts() {
        const productsGrid = document.getElementById('productsGrid');
        const featuredProducts = document.getElementById('featuredProducts');
        const loadingSpinner = document.getElementById('loadingSpinner');
        const noResults = document.getElementById('noResults');

        if (loadingSpinner) loadingSpinner.style.display = 'none';

        // Determine which container to use
        const container = productsGrid || featuredProducts;
        if (!container) return;

        // Show/hide no results
        if (this.filteredProducts.length === 0) {
            if (noResults) noResults.style.display = 'block';
            container.innerHTML = '';
            return;
        }

        if (noResults) noResults.style.display = 'none';

        // Get products for current page
        const startIndex = (this.currentPage - 1) * this.productsPerPage;
        const endIndex = startIndex + this.productsPerPage;
        const productsToShow = this.filteredProducts.slice(startIndex, endIndex);

        // Render products
        container.innerHTML = productsToShow.map(product => this.createProductCard(product)).join('');

        // Add click handlers for product cards
        container.querySelectorAll('.product-card').forEach(card => {
            card.dataset.productId = card.querySelector('[data-add-to-cart]')?.dataset.productId;
        });
    }

    createProductCard(product) {
        const discount = product.originalPrice ? 
            Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

        return `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    ${product.badge ? `<div class="product-badge">${product.badge}</div>` : ''}
                    <div class="product-actions">
                        <button class="action-btn" data-wishlist data-product-id="${product.id}" title="Add to Wishlist">
                            <i class="far fa-heart"></i>
                        </button>
                        <button class="action-btn" data-add-to-cart data-product-id="${product.id}" title="Add to Cart">
                            <i class="fas fa-shopping-cart"></i>
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-rating">
                        ${this.renderStars(product.rating)}
                        <span>(${product.reviews})</span>
                    </div>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price">
                        <span class="current-price">${this.formatPrice(product.price)}</span>
                        ${product.originalPrice ? `<span class="original-price">${this.formatPrice(product.originalPrice)}</span>` : ''}
                        ${discount > 0 ? `<span class="discount-badge">Save ${discount}%</span>` : ''}
                    </div>
                    <div class="product-meta">
                        <span class="product-brand">${product.brand}</span>
                        <span class="product-category">${product.category}</span>
                    </div>
                </div>
            </div>
        `;
    }

    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        let stars = '';
        
        // Full stars
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star star"></i>';
        }
        
        // Half star
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt star"></i>';
        }
        
        // Empty stars
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star star empty"></i>';
        }

        return stars;
    }

    updateResultsCount() {
        const resultsCount = document.getElementById('resultsCount');
        if (resultsCount) {
            resultsCount.textContent = `${this.filteredProducts.length} product${this.filteredProducts.length !== 1 ? 's' : ''} found`;
        }
    }

    renderPagination() {
        const pagination = document.getElementById('pagination');
        if (!pagination) return;

        const totalPages = Math.ceil(this.filteredProducts.length / this.productsPerPage);
        
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let paginationHTML = '';
        
        // Previous button
        paginationHTML += `
            <button class="pagination-btn ${this.currentPage === 1 ? 'disabled' : ''}" 
                    ${this.currentPage === 1 ? 'disabled' : ''} 
                    data-page="${this.currentPage - 1}">
                <i class="fas fa-chevron-left"></i>
                Previous
            </button>
        `;

        // Page numbers
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);

        if (startPage > 1) {
            paginationHTML += `<button class="pagination-btn" data-page="1">1</button>`;
            if (startPage > 2) {
                paginationHTML += `<span class="pagination-ellipsis">...</span>`;
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button class="pagination-btn ${i === this.currentPage ? 'active' : ''}" data-page="${i}">
                    ${i}
                </button>
            `;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHTML += `<span class="pagination-ellipsis">...</span>`;
            }
            paginationHTML += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
        }

        // Next button
        paginationHTML += `
            <button class="pagination-btn ${this.currentPage === totalPages ? 'disabled' : ''}" 
                    ${this.currentPage === totalPages ? 'disabled' : ''} 
                    data-page="${this.currentPage + 1}">
                Next
                <i class="fas fa-chevron-right"></i>
            </button>
        `;

        pagination.innerHTML = paginationHTML;

        // Add click handlers
        pagination.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (page && page !== this.currentPage) {
                    this.goToPage(page);
                }
            });
        });
    }

    goToPage(page) {
        this.currentPage = page;
        this.renderProducts();
        
        // Scroll to top of products
        const productsGrid = document.getElementById('productsGrid');
        if (productsGrid) {
            productsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    addToCart(productId, quantity = 1) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        if (window.app && window.app.addToCart) {
            window.app.addToCart(product, quantity);
        } else if (window.cartManager && window.cartManager.addToCart) {
            window.cartManager.addToCart(productId, quantity);
        }
    }

    toggleWishlist(productId) {
        const wishlist = this.getWishlist();
        const isInWishlist = wishlist.includes(productId);

        if (isInWishlist) {
            const updatedWishlist = wishlist.filter(id => id !== productId);
            localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
            this.showToast('Removed from wishlist', 'info');
        } else {
            wishlist.push(productId);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            this.showToast('Added to wishlist', 'success');
        }

        // Update wishlist button state
        this.updateWishlistButtons();
    }

    getWishlist() {
        const wishlist = localStorage.getItem('wishlist');
        return wishlist ? JSON.parse(wishlist) : [];
    }

    updateWishlistButtons() {
        const wishlist = this.getWishlist();
        document.querySelectorAll('[data-wishlist]').forEach(btn => {
            const productId = parseInt(btn.dataset.productId);
            const icon = btn.querySelector('i');
            
            if (wishlist.includes(productId)) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                btn.style.color = '#ef4444';
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                btn.style.color = '';
            }
        });
    }

    viewProduct(productId) {
        window.location.href = `product-detail.html?id=${productId}`;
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
}

// Initialize products manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('products.html') || 
        document.getElementById('featuredProducts') ||
        document.getElementById('productsGrid')) {
        window.productsManager = new ProductsManager();
    }
});
