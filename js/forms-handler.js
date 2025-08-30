/**
 * Forms Handler for Soul Art Hub
 * Handles newsletter, contact, and checkout forms with Formspree integration
 */

class FormsHandler {
    constructor() {
        this.init();
    }

    init() {
        console.log('🚀 Initializing Forms...');
        this.initializeNewsletterForms();
        this.initializeContactForm();
        this.initializeCheckoutForm();
        console.log('✅ All Forms initialized successfully');
    }

    /**
     * Initialize all newsletter forms
     */
    initializeNewsletterForms() {
        // Footer newsletter form
        const footerForm = document.getElementById('footer-newsletter-form');
        if (footerForm) {
            this.setupNewsletterForm(footerForm, 'footer');
            console.log('📝 Footer newsletter form initialized');
        }

        // Popup newsletter form
        const popupForm = document.querySelector('.newsletter-form');
        if (popupForm) {
            this.setupNewsletterForm(popupForm, 'popup');
            console.log('📝 Popup newsletter form initialized');
        }
    }

    /**
     * Initialize contact form
     */
    initializeContactForm() {
        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            this.setupContactForm(contactForm);
            console.log('📝 Contact form initialized');
        } else {
            console.log('ℹ️ Contact form not found on this page');
        }
    }

    /**
     * Initialize checkout form
     */
    initializeCheckoutForm() {
        const checkoutForm = document.getElementById('checkout-form');
        if (checkoutForm) {
            // Don't override checkout form if we're on checkout page
            // Let checkout-script.js handle it
            console.log('ℹ️ Checkout form found but not overriding (handled by checkout-script.js)');
            
            // Completely skip checkout form initialization on checkout page
            console.log('🔄 Checkout form initialization skipped to prevent conflicts');
            return;
        } else {
            console.log('ℹ️ Checkout form not found on this page');
        }
    }

    /**
     * Setup newsletter form with event listeners
     */
    setupNewsletterForm(form, type) {
        // Remove any existing event listeners
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        // Add submit event listener
        newForm.addEventListener('submit', (e) => this.handleNewsletterSubmit(e, type));
        
        // Store reference
        this[`${type}Form`] = newForm;
    }

    /**
     * Setup contact form with event listeners
     */
    setupContactForm(form) {
        // Remove any existing event listeners
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        // Add submit event listener
        newForm.addEventListener('submit', (e) => this.handleContactSubmit(e));
        
        // Store reference
        this.contactForm = newForm;
    }

    /**
     * Setup checkout form with event listeners
     */
    setupCheckoutForm(form) {
        // Remove any existing event listeners
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        // Add submit event listener
        newForm.addEventListener('submit', (e) => this.handleCheckoutSubmit(e));
        
        // Store reference
        this.checkoutForm = newForm;
    }

    /**
     * Handle newsletter form submission
     */
    async handleNewsletterSubmit(event, type) {
        event.preventDefault();
        console.log(`📧 Handling ${type} newsletter submission...`);
        
        const form = event.target;
        const emailInput = form.querySelector('input[type="email"]');
        const submitBtn = form.querySelector('button[type="submit"]');
        
        if (!emailInput || !submitBtn) {
            console.error('❌ Form elements not found');
            return;
        }

        const email = emailInput.value.trim();
        
        // Validate email
        if (!email || !this.isValidEmail(email)) {
            this.showMessage('Please enter a valid email address', 'error');
            return;
        }

        // Show loading state
        this.showLoadingState(submitBtn, true);

        try {
            // Submit to Formspree
            const success = await this.submitNewsletterToFormspree(email, type);
            
            if (success) {
                // Success
                this.showMessage('Thank you for subscribing! 🎉', 'success');
                form.reset();
                
                // Hide popup if it's popup form
                if (type === 'popup') {
                    this.hideNewsletterPopup();
                }
            } else {
                // Error
                this.showMessage('Something went wrong. Please try again.', 'error');
            }
        } catch (error) {
            console.error('❌ Newsletter submission error:', error);
            this.showMessage('Network error. Please check your connection.', 'error');
        } finally {
            // Hide loading state
            this.showLoadingState(submitBtn, false);
        }
    }

    /**
     * Handle contact form submission
     */
    async handleContactSubmit(event) {
        event.preventDefault();
        console.log('📧 Handling contact form submission...');
        
        const form = event.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        
        // Get form data
        const formData = new FormData(form);
        const name = formData.get('name').trim();
        const email = formData.get('email').trim();
        const subject = formData.get('subject').trim();
        const message = formData.get('message').trim();
        
        // Validate form data
        if (!name || !email || !subject || !message) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            this.showMessage('Please enter a valid email address', 'error');
            return;
        }

        // Show loading state
        this.showLoadingState(submitBtn, true);

        try {
            // Submit to Formspree
            const success = await this.submitContactToFormspree(formData);
            
            if (success) {
                // Success
                this.showMessage('Message sent successfully! We\'ll get back to you soon. 📧', 'success');
                form.reset();
            } else {
                // Error
                this.showMessage('Something went wrong. Please try again.', 'error');
            }
        } catch (error) {
            console.error('❌ Contact submission error:', error);
            this.showMessage('Network error. Please check your connection.', 'error');
        } finally {
            // Hide loading state
            this.showLoadingState(submitBtn, false);
        }
    }

    /**
     * Handle checkout form submission
     */
    async handleCheckoutSubmit(event) {
        event.preventDefault();
        console.log('🛒 Handling checkout form submission...');
        
        const form = event.target;
        const submitBtn = form.querySelector('.submit-order-btn');
        
        // Get form data
        const formData = new FormData(form);
        const name = formData.get('name').trim();
        const phone = formData.get('phone').trim();
        const email = formData.get('email').trim();
        const governorate = formData.get('governorate').trim();
        const address = formData.get('address').trim();
        const notes = formData.get('notes').trim();
        
        // Validate required fields
        if (!name || !phone || !email || !governorate || !address) {
            this.showMessage('Please fill in all required fields', 'error');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            this.showMessage('Please enter a valid email address', 'error');
            return;
        }

        // Show loading state
        this.showLoadingState(submitBtn, true);

        try {
            // Submit to Formspree
            const success = await this.submitCheckoutToFormspree(formData);
            
            if (success) {
                // Store order data in localStorage
                this.storeOrderData(formData);
                
                // Success message
                this.showMessage('Order submitted successfully! Redirecting to confirmation... 🎉', 'success');
                
                // Redirect to order confirmation after 3 seconds
                setTimeout(() => {
                    window.location.href = 'order-confirmation.html';
                }, 3000);
            } else {
                // Error
                this.showMessage('Something went wrong. Please try again.', 'error');
            }
        } catch (error) {
            console.error('❌ Checkout submission error:', error);
            this.showMessage('Network error. Please check your connection.', 'error');
        } finally {
            // Hide loading state
            this.showLoadingState(submitBtn, false);
        }
    }

    /**
     * Store order data in localStorage
     */
    storeOrderData(formData) {
        try {
            const orderData = {
                name: formData.get('name'),
                phone: formData.get('phone'),
                email: formData.get('email'),
                governorate: formData.get('governorate'),
                address: formData.get('address'),
                notes: formData.get('notes'),
                timestamp: new Date().toISOString(),
                // Add cart data if available
                cartItems: JSON.parse(localStorage.getItem('cart') || '[]'),
                cartTotal: localStorage.getItem('cartTotal') || '0',
                promoCode: formData.get('promo-code-applied') || '',
                discount: formData.get('promo-discount-percentage') || '0'
            };
            
            localStorage.setItem('lastOrderData', JSON.stringify(orderData));
            console.log('💾 Order data stored in localStorage:', orderData);
        } catch (error) {
            console.error('❌ Error storing order data:', error);
        }
    }

    /**
     * Submit newsletter email to Formspree
     */
    async submitNewsletterToFormspree(email, type) {
        try {
            console.log(`📤 Submitting newsletter to Formspree: ${email} (${type})`);
            
            const formData = new FormData();
            formData.append('email', email);
            formData.append('type', type);
            formData.append('source', 'newsletter');
            
            const response = await fetch('https://formspree.io/f/xkgvngjq', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                },
                redirect: 'manual',
                mode: 'cors'
            });
            
            console.log('📥 Newsletter Formspree response:', response.status, response.statusText);
            
            // Check if submission was successful
            if (response.ok || response.status === 0 || response.status === 200 || response.status === 302) {
                console.log('✅ Newsletter submitted successfully to Formspree');
                return true;
            } else {
                console.error('❌ Newsletter Formspree error:', response.status, response.statusText);
                return false;
            }
        } catch (error) {
            console.error('❌ Newsletter fetch error:', error);
            throw error;
        }
    }

    /**
     * Submit contact form to Formspree
     */
    async submitContactToFormspree(formData) {
        try {
            console.log('📤 Submitting contact form to Formspree');
            
            const response = await fetch('https://formspree.io/f/mqadannj', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                },
                redirect: 'manual',
                mode: 'cors'
            });
            
            console.log('📥 Contact Formspree response:', response.status, response.statusText);
            
            // Check if submission was successful
            if (response.ok || response.status === 0 || response.status === 200 || response.status === 302) {
                console.log('✅ Contact form submitted successfully to Formspree');
                return true;
            } else {
                console.error('❌ Contact Formspree error:', response.status, response.statusText);
                return false;
            }
        } catch (error) {
            console.error('❌ Contact fetch error:', error);
            throw error;
        }
    }

    /**
     * Submit checkout form to Formspree
     */
    async submitCheckoutToFormspree(formData) {
        try {
            console.log('📤 Submitting checkout form to Formspree');
            
            const response = await fetch('https://formspree.io/f/movnqlbn', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                },
                redirect: 'manual',
                mode: 'cors'
            });
            
            console.log('📥 Checkout Formspree response:', response.status, response.statusText);
            
            // Check if submission was successful
            if (response.ok || response.status === 0 || response.status === 200 || response.status === 302) {
                console.log('✅ Checkout form submitted successfully to Formspree');
                return true;
            } else {
                console.error('❌ Checkout Formspree error:', response.status, response.statusText);
                return false;
            }
        } catch (error) {
            console.error('❌ Checkout fetch error:', error);
            throw error;
        }
    }

    /**
     * Submit order to Formspree after order processing
     */
    async submitOrderToFormspree(orderData) {
        try {
            console.log('📤 Submitting order to Formspree:', orderData);
            
            // Create FormData for Formspree
            const formData = new FormData();
            
            // Customer information
            formData.append('name', orderData.customer.name || 'Not provided');
            formData.append('phone', orderData.customer.phone || 'Not provided');
            formData.append('email', orderData.customer.email || 'Not provided');
            formData.append('governorate', orderData.customer.governorate || 'Not specified');
            formData.append('address', orderData.customer.address || 'Not provided');
            formData.append('notes', orderData.customer.notes || '');
            
            // Order details
            formData.append('order_id', orderData.id || 'Soul-' + Date.now());
            formData.append('order_date', orderData.orderDate || orderData.timestamp || new Date().toISOString());
            formData.append('subtotal', `EGP ${orderData.subtotal || 0}`);
            formData.append('shipping', `EGP ${orderData.shipping || 60}`);
            formData.append('total', `EGP ${orderData.total || 0}`);
            
            // Promo code details
            if (orderData.promoCode || orderData.appliedPromoCode) {
                const promoCode = orderData.promoCode || orderData.appliedPromoCode;
                const promoDiscount = orderData.promoDiscount || 0;
                formData.append('promo_code', promoCode);
                formData.append('promo_discount', `EGP ${promoDiscount}`);
                
                // Add promo code data if available
                if (orderData.promoCodeData) {
                    formData.append('promo_description', orderData.promoCodeData.description || '');
                    formData.append('promo_percentage', orderData.promoCodeData.discount_percentage.toString());
                    formData.append('promo_max_discount', orderData.promoCodeData.max_discount.toString());
                }
            } else {
                formData.append('promo_code', 'None applied');
                formData.append('promo_discount', 'EGP 0');
            }
            
            // Items summary
            if (orderData.items && orderData.items.length > 0) {
                const itemsSummary = orderData.items.map(item => 
                    `${item.name} x${item.quantity} (EGP ${item.price})`
                ).join(', ');
                formData.append('items_summary', itemsSummary);
                
                // Add individual items for detailed tracking
                orderData.items.forEach((item, index) => {
                    formData.append(`item_${index + 1}_name`, item.name || 'Unknown item');
                    formData.append(`item_${index + 1}_price`, `EGP ${item.price || 0}`);
                    formData.append(`item_${index + 1}_quantity`, (item.quantity || 1).toString());
                    formData.append(`item_${index + 1}_total`, `EGP ${(item.price || 0) * (item.quantity || 1)}`);
                });
            } else {
                formData.append('items_summary', 'No items');
            }
            
            const response = await fetch('https://formspree.io/f/movnqlbn', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                },
                redirect: 'manual',
                mode: 'cors'
            });
            
            console.log('📥 Order Formspree response:', response.status, response.statusText);
            
            // Check if submission was successful
            if (response.ok || response.status === 0 || response.status === 200 || response.status === 302) {
                console.log('✅ Order submitted successfully to Formspree');
                return true;
            } else {
                console.error('❌ Order Formspree error:', response.status, response.statusText);
                return false;
            }
        } catch (error) {
            console.error('❌ Order Formspree submission error:', error);
            throw error;
        }
    }

    /**
     * Validate email format
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Show loading state
     */
    showLoadingState(button, isLoading) {
        if (!button) return;
        
        if (isLoading) {
            button.disabled = true;
            
            if (button.classList.contains('newsletter-center-submit-btn')) {
                button.innerHTML = '<span class="btn-loading">Subscribing...</span>';
            } else if (button.classList.contains('submit-order-btn')) {
                // Handle checkout button with proper span management
                const btnText = button.querySelector('.btn-text');
                const btnLoading = button.querySelector('.btn-loading');
                
                if (btnText && btnLoading) {
                    btnText.style.display = 'none';
                    btnLoading.classList.remove('hidden');
                } else {
                    button.innerHTML = '<span class="btn-loading">Processing...</span>';
                }
            } else if (button.textContent.includes('Send Message')) {
                button.innerHTML = '<span class="btn-loading">Sending...</span>';
            } else {
                button.innerHTML = '<span class="btn-loading">Subscribing...</span>';
            }
        } else {
            button.disabled = false;
            
            if (button.classList.contains('newsletter-center-submit-btn')) {
                button.innerHTML = '<span class="btn-text">Subscribe</span>';
            } else if (button.classList.contains('submit-order-btn')) {
                // Handle checkout button with proper span management
                const btnText = button.querySelector('.btn-text');
                const btnLoading = button.querySelector('.btn-loading');
                
                if (btnText && btnLoading) {
                    btnText.style.display = 'inline';
                    btnLoading.classList.add('hidden');
                } else {
                    button.innerHTML = '<span class="btn-text">Confirm Order</span>';
                }
            } else if (button.textContent.includes('Sending...')) {
                button.innerHTML = 'Send Message';
            } else {
                button.innerHTML = 'Subscribe Now';
            }
        }
    }

    /**
     * Show message to user
     */
    showMessage(message, type = 'success') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.success-message');
        existingMessages.forEach(msg => msg.remove());

        // Create message element
        const messageElement = document.createElement('div');
        messageElement.className = `success-message ${type}`;
        messageElement.textContent = message;

        // Add styles
        messageElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--primary)' : '#dc2626'};
            color: white;
            padding: 1rem 2rem;
            border-radius: 25px;
            z-index: 3000;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
            word-wrap: break-word;
        `;

        // Add to body
        document.body.appendChild(messageElement);

        // Remove after 4 seconds
        setTimeout(() => {
            messageElement.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.parentNode.removeChild(messageElement);
                }
            }, 300);
        }, 4000);
    }

    /**
     * Hide newsletter popup
     */
    hideNewsletterPopup() {
        const popup = document.getElementById('newsletter-popup');
        if (popup) {
            popup.classList.add('hidden');
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🌐 DOM loaded, initializing forms...');
    window.formsHandler = new FormsHandler();
});

// Add CSS animations for messages
const messageStyles = document.createElement('style');
messageStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .success-message.success {
        background: var(--primary);
    }
    
    .success-message.error {
        background: #dc2626;
    }
    
    .btn-loading {
        display: inline-block;
        animation: pulse 1.5s infinite;
    }
    
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
    }
`;
document.head.appendChild(messageStyles);
