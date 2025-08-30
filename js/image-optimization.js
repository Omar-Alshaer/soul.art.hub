/**
 * Image Optimization for Soul Art Hub
 * Improves image loading performance and user experience
 */

class ImageOptimizer {
    constructor() {
        this.images = [];
        this.observer = null;
        this.init();
    }

    init() {
        this.setupIntersectionObserver();
        this.optimizeExistingImages();
        this.addLoadingStates();
    }

    setupIntersectionObserver() {
        // Create intersection observer for lazy loading
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadImage(entry.target);
                    this.observer.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '50px 0px',
            threshold: 0.1
        });
    }

    optimizeExistingImages() {
        // Get all images on the page
        const images = document.querySelectorAll('img[data-src], img[src*="placeholder"]');
        
        images.forEach(img => {
            if (img.dataset.src) {
                this.observer.observe(img);
            }
        });
    }

    loadImage(img) {
        const src = img.dataset.src;
        if (!src) return;

        // Create a new image to preload
        const tempImg = new Image();
        
        tempImg.onload = () => {
            img.src = src;
            img.classList.remove('loading');
            img.classList.add('loaded');
            img.removeAttribute('data-src');
        };

        tempImg.onerror = () => {
            img.classList.remove('loading');
            img.classList.add('error');
            console.warn('Failed to load image:', src);
        };

        tempImg.src = src;
    }

    addLoadingStates() {
        // Add loading states to images
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            if (!img.complete) {
                img.classList.add('loading');
            } else {
                img.classList.add('loaded');
            }
        });
    }

    // Preload critical images
    preloadCriticalImages(imageUrls) {
        imageUrls.forEach(url => {
            const img = new Image();
            img.onerror = () => {
                console.log(`⚠️ Failed to preload image: ${url}`);
            };
            img.src = url;
        });
    }

    // Optimize hero image
    optimizeHeroImage() {
        const hero = document.querySelector('.hero');
        if (hero) {
            const heroImg = hero.querySelector('img');
            if (heroImg) {
                heroImg.loading = 'eager';
                heroImg.decoding = 'sync';
            }
        }
    }

    // Add blur-up effect for images
    addBlurUpEffect() {
        const images = document.querySelectorAll('img[data-blur]');
        images.forEach(img => {
            const blurUrl = img.dataset.blur;
            if (blurUrl) {
                img.style.filter = 'blur(10px)';
                img.style.transition = 'filter 0.3s ease';
                
                img.onload = () => {
                    img.style.filter = 'blur(0px)';
                };
            }
        });
    }
}

// Initialize image optimizer when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.imageOptimizer = new ImageOptimizer();
    
    // Preload critical images (only if they exist)
    const criticalImages = [
        '/assets/temp/background-light_M.jpg'
        // '/assets/temp/background-dark_M.jpg' // Commented out until image is available
    ];
    window.imageOptimizer.preloadCriticalImages(criticalImages);
    window.imageOptimizer.optimizeHeroImage();
});

// Add CSS for loading states
const style = document.createElement('style');
style.textContent = `
    img.loading {
        opacity: 0.3;
        transition: opacity 0.3s ease;
    }
    
    img.loaded {
        opacity: 1;
    }
    
    img.error {
        opacity: 0.5;
        filter: grayscale(100%);
    }
    
    /* Lazy loading placeholder */
    img[data-src] {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: loading 1.5s infinite;
    }
    
    @keyframes loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
    }
    
    /* Dark mode loading */
    [data-theme="dark"] img[data-src] {
        background: linear-gradient(90deg, #333 25%, #444 50%, #333 75%);
    }
`;
document.head.appendChild(style);
