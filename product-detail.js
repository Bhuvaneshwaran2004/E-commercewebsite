// Product Detail Management JavaScript
class ProductDetailManager {
    constructor() {
        this.product = null;
        this.selectedImageIndex = 0;
        this.quantity = 1;
        this.init();
    }

    init() {
        this.loadProduct();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Add to cart button
        const addToCartBtn = document.getElementById('addToCartBtn');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => {
                this.addToCart();
            });
        }

        // Buy now button
        const buyNowBtn = document.getElementById('buyNowBtn');
        if (buyNowBtn) {
            buyNowBtn.addEventListener('click', () => {
                this.buyNow();
            });
        }

        // Wishlist button
        const wishlistBtn = document.getElementById('wishlistBtn');
        if (wishlistBtn) {
            wishlistBtn.addEventListener('click', () => {
                this.toggleWishlist();
            });
        }

        // Quantity controls
        const decreaseBtn = document.getElementById('decreaseQty');
        const increaseBtn = document.getElementById('increaseQty');
        const quantityInput = document.getElementById('quantity');

        if (decreaseBtn) {
            decreaseBtn.addEventListener('click', () => {
                this.updateQuantity(-1);
            });
        }

        if (increaseBtn) {
            increaseBtn.addEventListener('click', () => {
                this.updateQuantity(1);
            });
        }

        if (quantityInput) {
            quantityInput.addEventListener('change', (e) => {
                this.setQuantity(parseInt(e.target.value));
            });
        }

        // Image thumbnails
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-thumbnail]')) {
                const index = parseInt(e.target.dataset.thumbnail);
                this.selectImage(index);
            }
        });

        // Tab navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('.tab-btn')) {
                this.switchTab(e.target.dataset.tab);
            }
        });

        // Image zoom
        const mainImage = document.getElementById('mainImage');
        if (mainImage) {
            mainImage.addEventListener('mouseenter', () => {
                this.showImageZoom();
            });

            mainImage.addEventListener('mouseleave', () => {
                this.hideImageZoom();
            });

            mainImage.addEventListener('mousemove', (e) => {
                this.updateImageZoom(e);
            });
        }
    }

    loadProduct() {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = parseInt(urlParams.get('id'));

        if (!productId) {
            this.showProductNotFound();
            return;
        }

        const products = window.sampleProducts || [];
        this.product = products.find(p => p.id === productId);

        if (!this.product) {
            this.showProductNotFound();
            return;
        }

        this.renderProduct();
        this.loadRelatedProducts();
    }

    renderProduct() {
        if (!this.product) return;

        // Update breadcrumb
        const breadcrumbProduct = document.getElementById('breadcrumbProduct');
        if (breadcrumbProduct) {
            breadcrumbProduct.textContent = this.product.name;
        }

        // Update page title
        document.title = `${this.product.name} - ShopEase`;

        // Hide loading spinner
        const loadingSpinner = document.getElementById('loadingSpinner');
        if (loadingSpinner) {
            loadingSpinner.style.display = 'none';
        }

        // Show product content
        const productContent = document.getElementById('productContent');
        if (productContent) {
            productContent.style.display = 'block';
        }

        // Render product details
        this.renderProductInfo();
        this.renderProductImages();
        this.renderProductTabs();
        this.updateWishlistButton();
    }

    renderProductInfo() {
        // Product name
        const productName = document.getElementById('productName');
        if (productName) {
            productName.textContent = this.product.name;
        }

        // Rating
        const productRating = document.getElementById('productRating');
        if (productRating) {
            productRating.innerHTML = this.renderStars(this.product.rating) + 
                `<span>(${this.product.reviews} reviews)</span>`;
        }

        // Brand and category
        const productBrand = document.getElementById('productBrand');
        const productCategory = document.getElementById('productCategory');
        
        if (productBrand) productBrand.textContent = this.product.brand;
        if (productCategory) productCategory.textContent = this.product.category;

        // Price
        const currentPrice = document.getElementById('currentPrice');
        const originalPrice = document.getElementById('originalPrice');
        const discountBadge = document.getElementById('discountBadge');

        if (currentPrice) currentPrice.textContent = this.formatPrice(this.product.price);
        
        if (this.product.originalPrice) {
            if (originalPrice) {
                originalPrice.textContent = this.formatPrice(this.product.originalPrice);
                originalPrice.style.display = 'inline';
            }
            
            const discount = Math.round(((this.product.originalPrice - this.product.price) / this.product.originalPrice) * 100);
            if (discountBadge) {
                discountBadge.textContent = `Save ${discount}%`;
                discountBadge.style.display = 'inline';
            }
        }

        // Description
        const productDescription = document.getElementById('productDescription');
        if (productDescription) {
            productDescription.textContent = this.product.description;
        }

        // Stock info
        const stockInfo = document.getElementById('stockInfo');
        if (stockInfo) {
            const stock = this.product.stock || 0;
            if (stock > 10) {
                stockInfo.innerHTML = `<span class="stock-available">In Stock (${stock} available)</span>`;
            } else if (stock > 0) {
                stockInfo.innerHTML = `<span class="stock-low">Only ${stock} left in stock!</span>`;
            } else {
                stockInfo.innerHTML = `<span class="stock-out">Out of Stock</span>`;
            }
        }

        // Product options
        this.renderProductOptions();
    }

    renderProductOptions() {
        // Size options
        if (this.product.sizes) {
            const sizeGroup = document.getElementById('sizeGroup');
            const sizeOptions = document.getElementById('sizeOptions');
            
            if (sizeGroup && sizeOptions) {
                sizeGroup.style.display = 'block';
                sizeOptions.innerHTML = this.product.sizes.map(size => `
                    <button class="option-btn" data-option="size" data-value="${size}">${size}</button>
                `).join('');
            }
        }

        // Color options
        if (this.product.colors) {
            const colorGroup = document.getElementById('colorGroup');
            const colorOptions = document.getElementById('colorOptions');
            
            if (colorGroup && colorOptions) {
                colorGroup.style.display = 'block';
                colorOptions.innerHTML = this.product.colors.map(color => `
                    <button class="option-btn color-option" data-option="color" data-value="${color}" 
                            style="background-color: ${this.getColorValue(color)}">
                        <span class="color-name">${color}</span>
                    </button>
                `).join('');
            }
        }
    }

    renderProductImages() {
        const mainImage = document.getElementById('mainImage');
        const thumbnailImages = document.getElementById('thumbnailImages');

        if (mainImage) {
            mainImage.src = this.product.images[0];
            mainImage.alt = this.product.name;
        }

        if (thumbnailImages && this.product.images.length > 1) {
            thumbnailImages.innerHTML = this.product.images.map((image, index) => `
                <button class="thumbnail-btn ${index === 0 ? 'active' : ''}" 
                        data-thumbnail="${index}">
                    <img src="${image}" alt="${this.product.name} ${index + 1}">
                </button>
            `).join('');
        }
    }

    renderProductTabs() {
        // Description tab
        const detailedDescription = document.getElementById('detailedDescription');
        if (detailedDescription) {
            detailedDescription.innerHTML = `
                <p>${this.product.description}</p>
                <h4>Key Features:</h4>
                <ul>
                    <li>High-quality materials and construction</li>
                    <li>Designed for durability and performance</li>
                    <li>Customer satisfaction guaranteed</li>
                    <li>Free shipping on orders over $50</li>
                </ul>
            `;
        }

        // Specifications tab
        const productSpecifications = document.getElementById('productSpecifications');
        if (productSpecifications) {
            productSpecifications.innerHTML = `
                <div class="spec-row">
                    <span class="spec-label">Brand</span>
                    <span class="spec-value">${this.product.brand}</span>
                </div>
                <div class="spec-row">
                    <span class="spec-label">Category</span>
                    <span class="spec-value">${this.product.category}</span>
                </div>
                <div class="spec-row">
                    <span class="spec-label">Price</span>
                    <span class="spec-value">${this.formatPrice(this.product.price)}</span>
                </div>
                <div class="spec-row">
                    <span class="spec-label">Rating</span>
                    <span class="spec-value">${this.product.rating}/5 (${this.product.reviews} reviews)</span>
                </div>
                <div class="spec-row">
                    <span class="spec-label">Stock</span>
                    <span class="spec-value">${this.product.stock || 0} available</span>
                </div>
            `;
        }

        // Reviews tab
        this.renderReviews();
    }

    renderReviews() {
        const reviewsSummary = document.getElementById('reviewsSummary');
        const reviewsList = document.getElementById('reviewsList');

        if (reviewsSummary) {
            reviewsSummary.innerHTML = `
                <div class="reviews-stats">
                    <div class="rating-overview">
                        <span class="rating-number">${this.product.rating}</span>
                        <div class="rating-stars">${this.renderStars(this.product.rating)}</div>
                        <span class="rating-count">${this.product.reviews} reviews</span>
                    </div>
                    <div class="rating-breakdown">
                        <div class="rating-bar">
                            <span>5★</span>
                            <div class="bar"><div class="fill" style="width: 80%"></div></div>
                            <span>80%</span>
                        </div>
                        <div class="rating-bar">
                            <span>4★</span>
                            <div class="bar"><div class="fill" style="width: 15%"></div></div>
                            <span>15%</span>
                        </div>
                        <div class="rating-bar">
                            <span>3★</span>
                            <div class="bar"><div class="fill" style="width: 3%"></div></div>
                            <span>3%</span>
                        </div>
                        <div class="rating-bar">
                            <span>2★</span>
                            <div class="bar"><div class="fill" style="width: 1%"></div></div>
                            <span>1%</span>
                        </div>
                        <div class="rating-bar">
                            <span>1★</span>
                            <div class="bar"><div class="fill" style="width: 1%"></div></div>
                            <span>1%</span>
                        </div>
                    </div>
                </div>
            `;
        }

        if (reviewsList) {
            // Generate sample reviews
            const sampleReviews = this.generateSampleReviews();
            reviewsList.innerHTML = sampleReviews.map(review => `
                <div class="review-item">
                    <div class="review-header">
                        <div class="reviewer-info">
                            <h4>${review.name}</h4>
                            <div class="review-rating">${this.renderStars(review.rating)}</div>
                        </div>
                        <span class="review-date">${review.date}</span>
                    </div>
                    <p class="review-text">${review.comment}</p>
                </div>
            `).join('');
        }
    }

    generateSampleReviews() {
        const names = ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Emily Brown', 'David Wilson'];
        const comments = [
            'Great product! Exceeded my expectations.',
            'Good quality and fast shipping.',
            'Exactly as described. Very satisfied.',
            'Could be better but overall good value.',
            'Amazing product! Highly recommended.'
        ];

        return names.map((name, index) => ({
            name,
            rating: 4 + Math.random(),
            comment: comments[index],
            date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
        }));
    }

    loadRelatedProducts() {
        const relatedProducts = document.getElementById('relatedProducts');
        const relatedProductsGrid = document.getElementById('relatedProductsGrid');

        if (!relatedProducts || !relatedProductsGrid) return;

        // Get related products (same category, different product)
        const related = (window.sampleProducts || [])
            .filter(p => p.category === this.product.category && p.id !== this.product.id)
            .slice(0, 4);

        if (related.length > 0) {
            relatedProducts.style.display = 'block';
            relatedProductsGrid.innerHTML = related.map(product => `
                <div class="product-card" data-product-id="${product.id}">
                    <div class="product-image">
                        <img src="${product.image}" alt="${product.name}">
                        <div class="product-actions">
                            <button class="action-btn" data-wishlist data-product-id="${product.id}">
                                <i class="far fa-heart"></i>
                            </button>
                            <button class="action-btn" data-add-to-cart data-product-id="${product.id}">
                                <i class="fas fa-shopping-cart"></i>
                            </button>
                        </div>
                    </div>
                    <div class="product-info">
                        <h3 class="product-name">${product.name}</h3>
                        <div class="product-price">
                            <span class="current-price">${this.formatPrice(product.price)}</span>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    selectImage(index) {
        this.selectedImageIndex = index;
        const mainImage = document.getElementById('mainImage');
        const thumbnails = document.querySelectorAll('.thumbnail-btn');

        if (mainImage) {
            mainImage.src = this.product.images[index];
        }

        thumbnails.forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }

    updateQuantity(change) {
        const newQuantity = this.quantity + change;
        const maxStock = this.product.stock || 10;
        
        if (newQuantity >= 1 && newQuantity <= maxStock) {
            this.quantity = newQuantity;
            this.updateQuantityDisplay();
        } else if (newQuantity > maxStock) {
            this.showToast(`Maximum stock is ${maxStock}`, 'warning');
        }
    }

    setQuantity(quantity) {
        const maxStock = this.product.stock || 10;
        this.quantity = Math.max(1, Math.min(quantity, maxStock));
        this.updateQuantityDisplay();
    }

    updateQuantityDisplay() {
        const quantityInput = document.getElementById('quantity');
        if (quantityInput) {
            quantityInput.value = this.quantity;
        }
    }

    addToCart() {
        if (!this.product) return;

        if (window.app && window.app.addToCart) {
            window.app.addToCart(this.product, this.quantity);
        } else if (window.cartManager && window.cartManager.addToCart) {
            window.cartManager.addToCart(this.product.id, this.quantity);
        }
    }

    buyNow() {
        this.addToCart();
        // Redirect to cart page
        setTimeout(() => {
            window.location.href = 'cart.html';
        }, 1000);
    }

    toggleWishlist() {
        if (!this.product) return;

        const wishlist = this.getWishlist();
        const isInWishlist = wishlist.includes(this.product.id);

        if (isInWishlist) {
            const updatedWishlist = wishlist.filter(id => id !== this.product.id);
            localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
            this.showToast('Removed from wishlist', 'info');
        } else {
            wishlist.push(this.product.id);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            this.showToast('Added to wishlist', 'success');
        }

        this.updateWishlistButton();
    }

    getWishlist() {
        const wishlist = localStorage.getItem('wishlist');
        return wishlist ? JSON.parse(wishlist) : [];
    }

    updateWishlistButton() {
        const wishlistBtn = document.getElementById('wishlistBtn');
        const icon = wishlistBtn?.querySelector('i');
        
        if (!wishlistBtn || !icon) return;

        const wishlist = this.getWishlist();
        const isInWishlist = wishlist.includes(this.product.id);

        if (isInWishlist) {
            icon.classList.remove('far');
            icon.classList.add('fas');
            wishlistBtn.style.backgroundColor = '#ef4444';
            wishlistBtn.style.color = 'white';
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
            wishlistBtn.style.backgroundColor = '';
            wishlistBtn.style.color = '';
        }
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab content
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === tabName);
        });
    }

    showImageZoom() {
        const imageZoom = document.getElementById('imageZoom');
        if (imageZoom) {
            imageZoom.style.display = 'block';
        }
    }

    hideImageZoom() {
        const imageZoom = document.getElementById('imageZoom');
        if (imageZoom) {
            imageZoom.style.display = 'none';
        }
    }

    updateImageZoom(e) {
        const imageZoom = document.getElementById('imageZoom');
        const zoomedImage = document.getElementById('zoomedImage');
        
        if (!imageZoom || !zoomedImage) return;

        const rect = e.target.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        zoomedImage.style.transformOrigin = `${x}% ${y}%`;
        zoomedImage.style.transform = 'scale(2)';
    }

    showProductNotFound() {
        const loadingSpinner = document.getElementById('loadingSpinner');
        const productNotFound = document.getElementById('productNotFound');

        if (loadingSpinner) loadingSpinner.style.display = 'none';
        if (productNotFound) productNotFound.style.display = 'block';
    }

    getColorValue(colorName) {
        const colors = {
            'Black': '#000000',
            'White': '#ffffff',
            'Navy': '#000080',
            'Gray': '#808080',
            'Red': '#ff0000',
            'Blue': '#0000ff',
            'Green': '#008000',
            'Yellow': '#ffff00'
        };
        return colors[colorName] || '#cccccc';
    }

    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        let stars = '';
        
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star star"></i>';
        }
        
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt star"></i>';
        }
        
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star star empty"></i>';
        }

        return stars;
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

// Initialize product detail manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('product-detail.html')) {
        window.productDetailManager = new ProductDetailManager();
    }
});
