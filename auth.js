// Authentication Management JavaScript
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadUserData();
        this.setupEventListeners();
        this.updateAuthState();
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }

        // Profile form
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleProfileUpdate();
            });
        }

        // Logout buttons
        const logoutBtns = document.querySelectorAll('#logoutBtn, #mobileLogoutBtn');
        logoutBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.handleLogout();
            });
        });

        // Edit profile button
        const editProfileBtn = document.getElementById('editProfileBtn');
        if (editProfileBtn) {
            editProfileBtn.addEventListener('click', () => {
                this.toggleProfileEdit();
            });
        }

        // Cancel edit button
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => {
                this.cancelProfileEdit();
            });
        }

        // Password toggle buttons
        this.setupPasswordToggles();

        // Password strength checker
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', () => {
                this.checkPasswordStrength();
            });
        }

        // Confirm password validation
        const confirmPasswordInput = document.getElementById('confirmPassword');
        if (confirmPasswordInput) {
            confirmPasswordInput.addEventListener('input', () => {
                this.validatePasswordMatch();
            });
        }
    }

    setupPasswordToggles() {
        const passwordToggles = document.querySelectorAll('.password-toggle');
        passwordToggles.forEach(toggle => {
            toggle.addEventListener('click', () => {
                const input = toggle.previousElementSibling;
                const icon = toggle.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        });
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

    saveUserData(user) {
        this.currentUser = user;
        localStorage.setItem('userData', JSON.stringify(user));
    }

    handleLogin() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;

        // Basic validation
        if (!this.validateEmail(email)) {
            this.showError('emailError', 'Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            this.showError('passwordError', 'Password must be at least 6 characters');
            return;
        }

        // Simulate login (in a real app, this would make an API call)
        this.simulateLogin(email, password, rememberMe);
    }

    handleRegister() {
        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;

        // Clear previous errors
        this.clearErrors();

        // Validation
        let hasErrors = false;

        if (firstName.length < 2) {
            this.showError('firstNameError', 'First name must be at least 2 characters');
            hasErrors = true;
        }

        if (lastName.length < 2) {
            this.showError('lastNameError', 'Last name must be at least 2 characters');
            hasErrors = true;
        }

        if (!this.validateEmail(email)) {
            this.showError('emailError', 'Please enter a valid email address');
            hasErrors = true;
        }

        if (!this.validatePassword(password)) {
            this.showError('passwordError', 'Password must contain at least one uppercase letter, one lowercase letter, and one number');
            hasErrors = true;
        }

        if (password !== confirmPassword) {
            this.showError('confirmPasswordError', 'Passwords do not match');
            hasErrors = true;
        }

        if (!agreeTerms) {
            this.showError('termsError', 'You must agree to the terms and conditions');
            hasErrors = true;
        }

        if (hasErrors) return;

        // Simulate registration
        this.simulateRegister(firstName, lastName, email, password);
    }

    handleProfileUpdate() {
        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const birthday = document.getElementById('birthday').value;

        // Basic validation
        if (firstName.length < 2) {
            this.showToast('First name must be at least 2 characters', 'error');
            return;
        }

        if (lastName.length < 2) {
            this.showToast('Last name must be at least 2 characters', 'error');
            return;
        }

        if (!this.validateEmail(email)) {
            this.showToast('Please enter a valid email address', 'error');
            return;
        }

        // Update user data
        const updatedUser = {
            ...this.currentUser,
            firstName,
            lastName,
            email,
            phone,
            birthday
        };

        this.saveUserData(updatedUser);
        this.showToast('Profile updated successfully!', 'success');
        this.cancelProfileEdit();
    }

    handleLogout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('userData');
            this.currentUser = null;
            this.updateAuthState();
            this.showToast('Logged out successfully', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }
    }

    simulateLogin(email, password, rememberMe) {
        // Show loading state
        const loginBtn = document.getElementById('loginBtn');
        const btnText = loginBtn.querySelector('.btn-text');
        const btnLoading = loginBtn.querySelector('.btn-loading');
        
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        loginBtn.disabled = true;

        // Simulate API call
        setTimeout(() => {
            // For demo purposes, accept any email/password combination
            const user = {
                id: Date.now(),
                firstName: email.split('@')[0],
                lastName: 'User',
                email: email,
                phone: '',
                birthday: '',
                createdAt: new Date().toISOString()
            };

            this.saveUserData(user);
            this.updateAuthState();
            
            btnText.style.display = 'flex';
            btnLoading.style.display = 'none';
            loginBtn.disabled = false;

            this.showToast('Login successful!', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }, 1500);
    }

    simulateRegister(firstName, lastName, email, password) {
        // Show loading state
        const registerBtn = document.getElementById('registerBtn');
        const btnText = registerBtn.querySelector('.btn-text');
        const btnLoading = registerBtn.querySelector('.btn-loading');
        
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        registerBtn.disabled = true;

        // Simulate API call
        setTimeout(() => {
            const user = {
                id: Date.now(),
                firstName,
                lastName,
                email,
                phone: '',
                birthday: '',
                createdAt: new Date().toISOString()
            };

            this.saveUserData(user);
            this.updateAuthState();
            
            btnText.style.display = 'flex';
            btnLoading.style.display = 'none';
            registerBtn.disabled = false;

            this.showToast('Account created successfully!', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }, 1500);
    }

    toggleProfileEdit() {
        const inputs = document.querySelectorAll('#profileForm input');
        const editBtn = document.getElementById('editProfileBtn');
        const formActions = document.getElementById('formActions');

        inputs.forEach(input => {
            input.readOnly = false;
            input.classList.remove('readonly');
        });

        editBtn.style.display = 'none';
        if (formActions) formActions.style.display = 'flex';
    }

    cancelProfileEdit() {
        const inputs = document.querySelectorAll('#profileForm input');
        const editBtn = document.getElementById('editProfileBtn');
        const formActions = document.getElementById('formActions');

        // Reset form to original values
        if (this.currentUser) {
            document.getElementById('firstName').value = this.currentUser.firstName || '';
            document.getElementById('lastName').value = this.currentUser.lastName || '';
            document.getElementById('email').value = this.currentUser.email || '';
            document.getElementById('phone').value = this.currentUser.phone || '';
            document.getElementById('birthday').value = this.currentUser.birthday || '';
        }

        inputs.forEach(input => {
            input.readOnly = true;
            input.classList.add('readonly');
        });

        editBtn.style.display = 'block';
        if (formActions) formActions.style.display = 'none';
    }

    checkPasswordStrength() {
        const password = document.getElementById('password').value;
        const strengthFill = document.getElementById('strengthFill');
        const strengthText = document.getElementById('strengthText');

        if (!strengthFill || !strengthText) return;

        let strength = 0;
        let strengthLabel = '';

        if (password.length >= 6) strength++;
        if (password.match(/[a-z]/)) strength++;
        if (password.match(/[A-Z]/)) strength++;
        if (password.match(/[0-9]/)) strength++;
        if (password.match(/[^a-zA-Z0-9]/)) strength++;

        const percentage = (strength / 5) * 100;
        strengthFill.style.width = `${percentage}%`;

        if (strength < 2) {
            strengthLabel = 'Weak';
            strengthFill.style.backgroundColor = '#ef4444';
        } else if (strength < 4) {
            strengthLabel = 'Medium';
            strengthFill.style.backgroundColor = '#f59e0b';
        } else {
            strengthLabel = 'Strong';
            strengthFill.style.backgroundColor = '#10b981';
        }

        strengthText.textContent = strengthLabel;
    }

    validatePasswordMatch() {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const errorEl = document.getElementById('confirmPasswordError');

        if (confirmPassword && password !== confirmPassword) {
            this.showError('confirmPasswordError', 'Passwords do not match');
        } else {
            this.clearError('confirmPasswordError');
        }
    }

    updateAuthState() {
        const isLoggedIn = !!this.currentUser;
        
        // Update navigation links
        const loginLinks = document.querySelectorAll('#loginLink, #mobileLoginLink');
        const profileLinks = document.querySelectorAll('#profileLink, #mobileProfileLink');
        const logoutBtns = document.querySelectorAll('#logoutBtn, #mobileLogoutBtn');
        const notLoggedIn = document.getElementById('notLoggedIn');
        const profileContent = document.getElementById('profileContent');

        loginLinks.forEach(link => {
            link.style.display = isLoggedIn ? 'none' : 'block';
        });
        
        profileLinks.forEach(link => {
            link.style.display = isLoggedIn ? 'block' : 'none';
        });
        
        logoutBtns.forEach(btn => {
            btn.style.display = isLoggedIn ? 'block' : 'none';
        });

        // Update profile page
        if (notLoggedIn && profileContent) {
            notLoggedIn.style.display = isLoggedIn ? 'none' : 'block';
            profileContent.style.display = isLoggedIn ? 'block' : 'none';
        }

        // Update profile form if on profile page
        if (isLoggedIn && this.currentUser) {
            this.updateProfileForm();
        }
    }

    updateProfileForm() {
        if (!this.currentUser) return;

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

        // Update user name in profile links
        const profileLinks = document.querySelectorAll('#profileLink, #mobileProfileLink');
        profileLinks.forEach(link => {
            link.textContent = this.currentUser.firstName || 'Profile';
        });
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    validatePassword(password) {
        const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
        return re.test(password);
    }

    showError(elementId, message) {
        const errorEl = document.getElementById(elementId);
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        }
    }

    clearError(elementId) {
        const errorEl = document.getElementById(elementId);
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.style.display = 'none';
        }
    }

    clearErrors() {
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(el => {
            el.textContent = '';
            el.style.display = 'none';
        });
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

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});
