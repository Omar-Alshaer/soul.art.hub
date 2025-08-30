/**
 * Footer Loader - Loads the common footer into all pages
 * This eliminates code duplication across all HTML files
 */

class FooterLoader {
    constructor() {
        this.footerContainer = null;
        this.footerPath = 'footer.html';
    }

    /**
     * Initialize footer loading
     */
    init() {
        this.findFooterContainer();
        if (this.footerContainer) {
            this.loadFooter();
        } else {
            console.warn('Footer container not found');
        }
    }

    /**
     * Find the footer container in the current page
     */
    findFooterContainer() {
        // Look for existing footer or create a placeholder
        this.footerContainer = document.querySelector('.footer') || 
                              document.querySelector('#footer-placeholder') ||
                              document.querySelector('footer');
        
        if (!this.footerContainer) {
            // Create a footer placeholder if none exists
            this.footerContainer = document.createElement('div');
            this.footerContainer.id = 'footer-placeholder';
            document.body.appendChild(this.footerContainer);
        }
    }

    /**
     * Load footer content from footer.html
     */
    async loadFooter() {
        try {
            const response = await fetch(this.footerPath);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const footerContent = await response.text();
            
            // Replace the footer container content
            this.footerContainer.outerHTML = footerContent;
            
            // Re-initialize footer-specific functionality
            this.initializeFooterFunctionality();
            
            console.log('✅ Footer loaded successfully');
            
        } catch (error) {
            console.error('❌ Error loading footer:', error);
            this.showFallbackFooter();
        }
    }

    /**
     * Initialize footer-specific functionality after loading
     */
    initializeFooterFunctionality() {
        // Initialize newsletter form functionality
        this.initializeNewsletterForm();
        
        // Initialize social links
        this.initializeSocialLinks();
        
        // Initialize theme toggle if available
        this.initializeThemeToggle();
    }

    /**
     * Initialize newsletter form in footer
     */
    initializeNewsletterForm() {
        const newsletterForm = document.getElementById('footer-newsletter-form');
        if (newsletterForm) {
            // Remove existing event listeners to prevent duplicates
            const newForm = newsletterForm.cloneNode(true);
            newsletterForm.parentNode.replaceChild(newForm, newsletterForm);
            
            // Add event listener for form submission
            newForm.addEventListener('submit', this.handleNewsletterSubmit.bind(this));
            
            console.log('✅ Footer newsletter form initialized');
        }
    }

    /**
     * Handle newsletter form submission
     */
    async handleNewsletterSubmit(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = new FormData(form);
        const email = formData.get('email');
        
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                this.showNewsletterMessage('✅ Thank you for subscribing!', 'success');
                form.reset();
            } else {
                throw new Error('Subscription failed');
            }
            
        } catch (error) {
            console.error('Newsletter submission error:', error);
            this.showNewsletterMessage('❌ Subscription failed. Please try again.', 'error');
        }
    }

    /**
     * Show newsletter message
     */
    showNewsletterMessage(message, type = 'info') {
        const messageElement = document.getElementById('newsletter-message');
        if (messageElement) {
            messageElement.textContent = message;
            messageElement.className = `newsletter-message ${type}`;
            messageElement.style.display = 'block';
            
            // Hide message after 5 seconds
            setTimeout(() => {
                messageElement.style.display = 'none';
            }, 5000);
        }
    }

    /**
     * Initialize social links
     */
    initializeSocialLinks() {
        const socialLinks = document.querySelectorAll('.social-link');
        socialLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                // Add your social media functionality here
                console.log('Social link clicked:', link.textContent);
            });
        });
    }

    /**
     * Initialize theme toggle if available
     */
    initializeThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle && !themeToggle.hasAttribute('data-footer-initialized')) {
            themeToggle.setAttribute('data-footer-initialized', 'true');
            console.log('✅ Footer theme toggle initialized');
        }
    }

    /**
     * Show fallback footer if loading fails
     */
    showFallbackFooter() {
        const fallbackFooter = `
            <footer class="footer">
                <div class="footer-top">
                    <div class="container">
                        <div class="footer-content">
                            <div class="footer-section">
                                <div class="footer-logo">
                                    <img src="assets/temp/soul-light.png" alt="Soul Art Hub" class="logo-image light-logo">
                                    <img src="assets/temp/soul-dark.png" alt="Soul Art Hub" class="logo-image dark-logo">
                                    <span class="logo-subtitle">Art Hub</span>
                                </div>
                                <p class="footer-description">
                                    The soul of art and creativity in every product.
                                </p>
                            </div>
                            <div class="footer-section">
                                <h3 class="footer-title">Quick Links</h3>
                                <ul class="footer-links">
                                    <li><a href="index.html">Home</a></li>
                                    <li><a href="shop.html">Shop</a></li>
                                    <li><a href="offers.html">Offers</a></li>
                                    <li><a href="about.html">About</a></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="footer-bottom">
                    <div class="container">
                        <div class="footer-bottom-content">
                            <div class="copyright">
                                <p>&copy; 2025 Soul Art Hub. All rights reserved.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        `;
        
        this.footerContainer.innerHTML = fallbackFooter;
        console.log('⚠️ Fallback footer displayed');
    }
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const footerLoader = new FooterLoader();
    footerLoader.init();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FooterLoader;
}
