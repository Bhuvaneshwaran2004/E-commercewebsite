// Profile Management JavaScript
class ProfileManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadUserData();
        this.setupEventListeners();
        this.updateProfileDisplay();
    }

    setupEventListeners() {
        // Tab navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('.nav-item')) {
                e.preventDefault();
                this.switchTab(e.target.dataset.tab);
            }
        });

        // Address modal
        const addAddressBtn = document.getElementById('addAddressBtn');
        const addFirstAddressBtn = document.getElementById('addFirstAddressBtn');
        const addressModal = document.getElementById('addressModal');
        const addressModalClose = document.getElementById('addressModalClose');
        const cancelAddressBtn = document.getElementById('cancelAddressBtn');

        if (addAddressBtn) {
            addAddressBtn.addEventListener('click', () => {
                this.openAddressModal();
            });
        }

        if (addFirstAddressBtn) {
            addFirstAddressBtn.addEventListener('click', () => {
                this.openAddressModal();
            });
        }

        if (addressModalClose) {
            addressModalClose.addEventListener('click', () => {
                this.closeAddressModal();
            });
        }

        if (cancelAddressBtn) {
            cancelAddressBtn.addEventListener('click', () => {
                this.closeAddressModal();
            });
        }

        // Address form
        const addressForm = document.getElementById('addressForm');
        if (addressForm) {
            addressForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveAddress();
            });
        }

        // Close modal when clicking outside
        if (addressModal) {
            addressModal.addEventListener('click', (e) => {
                if (e.target === addressModal) {
                    this.closeAddressModal();
                }
            });
        }
    }

    loadUserData() {
        const userData = localStorage.getItem('userData');
        if (userData) {
            try {
                this.currentUser = JSON.parse(userData);
            } catch (error) {
                console.error('Error parsing user data:', error);
                localStorage.removeItem('userData');
            }
        }
    }

    updateProfileDisplay() {
        if (!this.currentUser) {
            this.showNotLoggedIn();
            return;
        }

        this.hideNotLoggedIn();
        this.updateProfileInfo();
        this.loadOrders();
        this.loadWishlist();
        this.loadAddresses();
    }

    showNotLoggedIn() {
        const notLoggedIn = document.getElementById('notLoggedIn');
        const profileContent = document.getElementById('profileContent');

        if (notLoggedIn) notLoggedIn.style.display = 'block';
        if (profileContent) profileContent.style.display = 'none';
    }

    hideNotLoggedIn() {
        const notLoggedIn = document.getElementById('notLoggedIn');
        const profileContent = document.getElementById('profileContent');

        if (notLoggedIn) notLoggedIn.style.display = 'none';
        if (profileContent) profileContent.style.display = 'block';
    }

    updateProfileInfo() {
        if (!this.currentUser) return;

        // Update user name and email
        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');

        if (userName) {
            userName.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        }

        if (userEmail) {
            userEmail.textContent = this.currentUser.email;
        }

        // Update profile form
        const firstName = document.getElementById('firstName');
        const lastName = document.getElementById('lastName');
        const email = document.getElementById('email');
        const phone = document.getElementById('phone');
        const birthday = document.getElementById('birthday');

        if (firstName) firstName.value = this.currentUser.firstName || '';
        if (lastName) lastName.value = this.currentUser.lastName || '';
        if (email) email.value = this.currentUser.email || '';
        if (phone) phone.value = this.currentUser.phone || '';
        if (birthday) birthday.value = this.currentUser.birthday || '';

        // Update stats
        this.updateUserStats();
    }

    updateUserStats() {
        const totalOrders = document.getElementById('totalOrders');
        const totalSpent = document.getElementById('totalSpent');

        // Get orders from localStorage
        const orders = this.getOrders();
        const orderCount = orders.length;
        const spentAmount = orders.reduce((total, order) => total + order.total, 0);

        if (totalOrders) totalOrders.textContent = orderCount;
        if (totalSpent) totalSpent.textContent = this.formatPrice(spentAmount);
    }

    switchTab(tabName) {
        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.tab === tabName);
        });

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === tabName);
        });
    }

    loadOrders() {
        const ordersList = document.getElementById('ordersList');
        const emptyOrders = document.getElementById('emptyOrders');

        if (!ordersList) return;

        const orders = this.getOrders();

        if (orders.length === 0) {
            if (emptyOrders) emptyOrders.style.display = 'block';
            ordersList.innerHTML = '';
            return;
        }

        if (emptyOrders) emptyOrders.style.display = 'none';

        ordersList.innerHTML = orders.map(order => `
            <div class="order-item">
                <div class="order-header">
                    <h4>Order #${order.id}</h4>
                    <span class="order-date">${this.formatDate(order.date)}</span>
                </div>
                <div class="order-details">
                    <div class="order-items">
                        ${order.items.map(item => `
                            <div class="order-item-detail">
                                <img src="${item.image}" alt="${item.name}">
                                <div class="item-info">
                                    <h5>${item.name}</h5>
                                    <span>Qty: ${item.quantity}</span>
                                </div>
                                <span class="item-price">${this.formatPrice(item.price * item.quantity)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="order-total">
                        <strong>Total: ${this.formatPrice(order.total)}</strong>
                    </div>
                    <div class="order-status">
                        <span class="status-badge ${order.status}">${order.status}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadWishlist() {
        const wishlistGrid = document.getElementById('wishlistGrid');
        const emptyWishlist = document.getElementById('emptyWishlist');

        if (!wishlistGrid) return;

        const wishlist = this.getWishlist();
        const products = window.sampleProducts || [];
        const wishlistProducts = products.filter(p => wishlist.includes(p.id));

        if (wishlistProducts.length === 0) {
            if (emptyWishlist) emptyWishlist.style.display = 'block';
            wishlistGrid.innerHTML = '';
            return;
        }

        if (emptyWishlist) emptyWishlist.style.display = 'none';

        wishlistGrid.innerHTML = wishlistProducts.map(product => `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                    <div class="product-actions">
                        <button class="action-btn" data-wishlist data-product-id="${product.id}">
                            <i class="fas fa-heart"></i>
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

    loadAddresses() {
        const addressesList = document.getElementById('addressesList');
        const emptyAddresses = document.getElementById('emptyAddresses');

        if (!addressesList) return;

        const addresses = this.getAddresses();

        if (addresses.length === 0) {
            if (emptyAddresses) emptyAddresses.style.display = 'block';
            addressesList.innerHTML = '';
            return;
        }

        if (emptyAddresses) emptyAddresses.style.display = 'none';

        addressesList.innerHTML = addresses.map((address, index) => `
            <div class="address-item">
                <div class="address-header">
                    <h4>${address.name}</h4>
                    <div class="address-actions">
                        <button class="btn btn-outline btn-small" onclick="profileManager.editAddress(${index})">Edit</button>
                        <button class="btn btn-outline btn-small" onclick="profileManager.deleteAddress(${index})">Delete</button>
                    </div>
                </div>
                <div class="address-details">
                    <p>${address.street}</p>
                    <p>${address.city}, ${address.state} ${address.zipCode}</p>
                    <p>${address.country}</p>
                </div>
            </div>
        `).join('');
    }

    openAddressModal() {
        const addressModal = document.getElementById('addressModal');
        const addressModalTitle = document.getElementById('addressModalTitle');
        const addressForm = document.getElementById('addressForm');

        if (addressModalTitle) {
            addressModalTitle.textContent = 'Add Address';
        }

        if (addressForm) {
            addressForm.reset();
        }

        if (addressModal) {
            addressModal.style.display = 'flex';
        }
    }

    closeAddressModal() {
        const addressModal = document.getElementById('addressModal');
        if (addressModal) {
            addressModal.style.display = 'none';
        }
    }

    saveAddress() {
        const formData = new FormData(document.getElementById('addressForm'));
        const address = {
            name: formData.get('addressName'),
            street: formData.get('street'),
            city: formData.get('city'),
            state: formData.get('state'),
            zipCode: formData.get('zipCode'),
            country: formData.get('country')
        };

        // Validate required fields
        if (!address.name || !address.street || !address.city || !address.state || !address.zipCode) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        const addresses = this.getAddresses();
        addresses.push(address);
        localStorage.setItem('addresses', JSON.stringify(addresses));

        this.loadAddresses();
        this.closeAddressModal();
        this.showToast('Address saved successfully!', 'success');
    }

    editAddress(index) {
        const addresses = this.getAddresses();
        const address = addresses[index];

        if (!address) return;

        // Fill form with address data
        document.getElementById('addressName').value = address.name;
        document.getElementById('street').value = address.street;
        document.getElementById('city').value = address.city;
        document.getElementById('state').value = address.state;
        document.getElementById('zipCode').value = address.zipCode;
        document.getElementById('country').value = address.country;

        // Update modal title
        const addressModalTitle = document.getElementById('addressModalTitle');
        if (addressModalTitle) {
            addressModalTitle.textContent = 'Edit Address';
        }

        // Store editing index
        document.getElementById('addressForm').dataset.editingIndex = index;

        this.openAddressModal();
    }

    deleteAddress(index) {
        if (confirm('Are you sure you want to delete this address?')) {
            const addresses = this.getAddresses();
            addresses.splice(index, 1);
            localStorage.setItem('addresses', JSON.stringify(addresses));

            this.loadAddresses();
            this.showToast('Address deleted successfully', 'success');
        }
    }

    getOrders() {
        const orders = localStorage.getItem('orders');
        return orders ? JSON.parse(orders) : [];
    }

    getWishlist() {
        const wishlist = localStorage.getItem('wishlist');
        return wishlist ? JSON.parse(wishlist) : [];
    }

    getAddresses() {
        const addresses = localStorage.getItem('addresses');
        return addresses ? JSON.parse(addresses) : [];
    }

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

// Initialize profile manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('profile.html')) {
        window.profileManager = new ProfileManager();
    }
});
