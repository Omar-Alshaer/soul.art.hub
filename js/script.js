// Main JavaScript file for Soul Art Hub

// Theme functionality
let currentTheme = localStorage.getItem('theme') || 'light';

// Mute non-essential console logs globally (keep errors/warnings)
if (typeof window !== 'undefined') {
    window.DEBUG = false;
    if (!window.DEBUG && typeof console !== 'undefined') {
        try { console.log = function(){}; } catch(e) {}
    }
}

// Loading screen functionality
document.addEventListener('DOMContentLoaded', function() {
    
    const loadingScreen = document.getElementById('loading-screen');
    const mainContent = document.getElementById('main-content');
    
    // Initialize cart system
    if (window.cartManager) {
        window.cartManager.initializeCart();
    }
    
    // Only run loading screen logic if elements exist
    if (loadingScreen && mainContent) {
        // Simulate loading time
        setTimeout(() => {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                mainContent.classList.remove('hidden');
            }, 500);
        }, 2000);
        
        // Show newsletter popup after loading screen disappears
        setTimeout(() => {
            showNewsletterPopup();
        }, 2500);
    } else {
        // If no loading screen, show newsletter popup after a delay
        setTimeout(() => {
            showNewsletterPopup();
        }, 1000);
    }
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Initialize theme - Always initialize theme regardless of loading screen
    initializeTheme();
});

// Initialize all event listeners
function initializeEventListeners() {
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', addToCart);
    });
    
    // Prevent product card links from triggering when clicking buttons
    document.querySelectorAll('.product-card-link').forEach(link => {
        const button = link.querySelector('.add-to-cart');
        if (button) {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
            });
        }
    });
    
    // Newsletter popup
    const newsletterClose = document.getElementById('newsletter-close');
    if (newsletterClose) {
        newsletterClose.addEventListener('click', function() {
            hideNewsletterPopup();
            // Show popup again after 5M
            setTimeout(() => {
                showNewsletterPopup();
            }, 5 * 60 * 1000);
        });
    }
    
    // Newsletter form
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletterSubmit);
    }
    
    // Footer newsletter form - Now handled by formspree-handler.js
    // const footerNewsletterForm = document.getElementById('footer-newsletter-form');
    // if (footerNewsletterForm) {
    //     footerNewsletterForm.addEventListener('submit', handleFooterNewsletterSubmit);
    // }
    
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) {
        hamburger.addEventListener('click', toggleMobileMenu);
    }
    
    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

// Cart functions
function addToCart(event) {
    const button = event.target;
    const productId = button.dataset.id;
    const productName = button.dataset.name;
    const productPrice = parseInt(button.dataset.price);
    
    if (!productId || !productName || !productPrice) {
        return;
    }
    
    const productData = {
        id: productId,
        name: productName,
        price: productPrice,
        quantity: 1
    };
    
    if (window.cartManager && window.cartManager.addProductToCart(productData)) {
        // Show success message
        showSuccessMessage('Product added to cart!');
        
        // Animate button
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = 'scale(1)';
        }, 150);
    }
}

// Show success message
function showSuccessMessage(message) {
    // Create success message element
    const successMsg = document.createElement('div');
    successMsg.className = 'success-message';
    successMsg.textContent = message;
    successMsg.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary);
        color: white;
        padding: 1rem 2rem;
        border-radius: 25px;
        z-index: 3000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(successMsg);
    
    // Remove after 3 seconds
    setTimeout(() => {
        successMsg.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(successMsg);
        }, 300);
    }, 3000);
}

// Newsletter popup functions
function showNewsletterPopup() {
    const popup = document.getElementById('newsletter-popup');
    if (popup) {
        popup.classList.remove('hidden');
    }
}

function hideNewsletterPopup() {
    const popup = document.getElementById('newsletter-popup');
    if (popup) {
        popup.classList.add('hidden');
    }
}

function handleNewsletterSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const email = form.querySelector('input[type="email"]').value;
    
    if (email) {
        // Show success message
        showSuccessMessage('Thank you for subscribing!');
        hideNewsletterPopup();
        
        // Reset form
        form.reset();
        
        // Show popup again after 2 seconds for new visitors
        setTimeout(() => {
            showNewsletterPopup();
        }, 2000);
    }
}

// Footer newsletter functions - Now handled by formspree-handler.js
// All newsletter functionality has been moved to formspree-handler.js
// for better integration with Formspree and consistent behavior across all forms

// Mobile menu toggle
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    const hamburger = document.querySelector('.hamburger');
    
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
}

// Theme management functions
function initializeTheme() {
    // Set theme on document root
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    // Update theme toggle button
    updateThemeToggle();
    
    // Update logo images
    updateLogoImages();
    
    // Apply theme to body as well for better compatibility
    document.body.setAttribute('data-theme', currentTheme);
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // Update document root
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    // Update body
    document.body.setAttribute('data-theme', currentTheme);
    
    // Save to localStorage
    localStorage.setItem('theme', currentTheme);
    
    // Update theme toggle button
    updateThemeToggle();
    
    // Update logo images
    updateLogoImages();
}

function updateThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.setAttribute('data-theme', currentTheme);
        
        // Update button text based on current theme
        const sunIcon = themeToggle.querySelector('.sun-icon');
        const moonIcon = themeToggle.querySelector('.moon-icon');
        
        if (sunIcon && moonIcon) {
            if (currentTheme === 'dark') {
                sunIcon.style.display = 'none';
                moonIcon.style.display = 'inline';
            } else {
                sunIcon.style.display = 'inline';
                moonIcon.style.display = 'none';
            }
        }
    }
}

// Update logo images based on theme
function updateLogoImages() {
    const lightLogos = document.querySelectorAll('.light-logo');
    const darkLogos = document.querySelectorAll('.dark-logo');
    const currentTheme = document.documentElement.getAttribute('data-theme');
    
    if (currentTheme === 'dark') {
        lightLogos.forEach(logo => {
            logo.style.opacity = '0';
            logo.style.display = 'none';
        });
        darkLogos.forEach(logo => {
            logo.style.opacity = '1';
            logo.style.display = 'block';
        });
    } else {
        lightLogos.forEach(logo => {
            logo.style.opacity = '1';
            logo.style.display = 'block';
        });
        darkLogos.forEach(logo => {
            logo.style.opacity = '0';
            logo.style.display = 'none';
        });
    }
}

// Page Transition Animation
function initPageTransitions() {
    // Create transition overlay
    const transitionOverlay = document.createElement('div');
    transitionOverlay.className = 'page-transition';
    
    // Create loading content similar to original loading screen
    const loadingContent = document.createElement('div');
    loadingContent.className = 'loading-content';
    
    const logoText = document.createElement('div');
    logoText.className = 'logo-text';
            logoText.textContent = 'Soul';
    
    const loadingSubtitle = document.createElement('div');
    loadingSubtitle.className = 'loading-subtitle';
    loadingSubtitle.textContent = 'Art Hub';
    
    const artisticProgress = document.createElement('div');
    artisticProgress.className = 'artistic-progress';
    
    const progressBar = document.createElement('div');
    progressBar.className = 'progress-bar';
    
    artisticProgress.appendChild(progressBar);
    loadingContent.appendChild(logoText);
    loadingContent.appendChild(loadingSubtitle);
    loadingContent.appendChild(artisticProgress);
    transitionOverlay.appendChild(loadingContent);
    
    document.body.appendChild(transitionOverlay);

    // Add page-content class to main content
    const mainContent = document.querySelector('main') || document.querySelector('.main-content') || document.body;
    if (mainContent) {
        mainContent.classList.add('page-content');
    }

    // Handle all internal links
    document.addEventListener('click', function(e) {
        const link = e.target.closest('a');
        if (link && link.href && link.href.includes(window.location.origin) && !link.href.includes('#') && !link.href.includes('javascript:')) {
            e.preventDefault();
            
            // Show transition
            transitionOverlay.classList.add('active');
            
            // Navigate after animation
            setTimeout(() => {
                window.location.href = link.href;
            }, 800);
        }
    });

    // Handle form submissions
    document.addEventListener('submit', function(e) {
        const form = e.target;
        if (form.action && form.action.includes(window.location.origin)) {
            // Show transition for form submissions
            transitionOverlay.classList.add('active');
        }
    });

    // Handle browser back/forward
    window.addEventListener('pageshow', function(e) {
        if (e.persisted) {
            // Page loaded from cache, hide transition
            transitionOverlay.classList.remove('active');
        }
    });

    // Hide transition when page loads
    window.addEventListener('load', function() {
        setTimeout(() => {
            transitionOverlay.classList.remove('active');
        }, 100);
    });

    // Hide transition on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(() => {
                transitionOverlay.classList.remove('active');
            }, 100);
        });
    } else {
        setTimeout(() => {
            transitionOverlay.classList.remove('active');
        }, 100);
    }
}

// Initialize page transitions
initPageTransitions();
