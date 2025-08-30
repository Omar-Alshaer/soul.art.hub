/**
 * Products Image Loader - Loads product images from products.json
 * This ensures consistent product images across all pages
 */

class ProductsImageLoader {
    constructor() {
        this.products = [];
        this.isLoaded = false;
        this.loadingPromise = null;
    }

    /**
     * Load products from products.json
     */
    async loadProducts() {
        if (this.isLoaded) {
            return this.products;
        }

        if (this.loadingPromise) {
            return this.loadingPromise;
        }

        this.loadingPromise = this._loadProductsFromFile();
        return this.loadingPromise;
    }

    /**
     * Internal method to load products from file
     */
    async _loadProductsFromFile() {
        try {
            const response = await fetch('products.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.products = data.products || [];
            this.isLoaded = true;
            
            console.log(`✅ ProductsImageLoader: Loaded ${this.products.length} products`);
            return this.products;
            
        } catch (error) {
            console.error('❌ ProductsImageLoader: Error loading products:', error);
            this.products = [];
            this.isLoaded = false;
            throw error;
        }
    }

    /**
     * Get product by ID
     */
    getProductById(productId) {
        return this.products.find(product => product.id === productId);
    }

    /**
     * Get product image by ID
     */
    getProductImage(productId) {
        const product = this.getProductById(productId);
        return product ? product.mainImage : null;
    }

    /**
     * Get product details by ID
     */
    getProductDetails(productId) {
        const product = this.getProductById(productId);
        if (!product) return null;

        return {
            id: product.id,
            name: product.name,
            category: product.category,
            currentPrice: product.currentPrice,
            originalPrice: product.originalPrice,
            discount: product.discount,
            mainImage: product.mainImage,
            rating: product.rating,
            reviewsCount: product.reviewsCount,
            featured: product.featured,
            isNew: product.isNew,
            isBestSeller: product.isBestSeller
        };
    }

    /**
     * Update cart items with product images
     */
    async updateCartItemsImages() {
        const cartItems = document.querySelectorAll('.cart-item');
        
        cartItems.forEach(async (cartItem) => {
            const itemId = cartItem.dataset.itemId;
            const imageElement = cartItem.querySelector('.cart-item-image img');
            
            if (imageElement && itemId) {
                try {
                    const productImage = this.getProductImage(itemId);
                    if (productImage) {
                        imageElement.src = productImage;
                        console.log(`✅ Updated cart item image for product ${itemId}`);
                    }
                } catch (error) {
                    console.error(`❌ Error updating cart item image for product ${itemId}:`, error);
                }
            }
        });
    }

    /**
     * Update wishlist items with product images
     */
    async updateWishlistItemsImages() {
        const wishlistItems = document.querySelectorAll('.wishlist-item');
        
        wishlistItems.forEach(async (wishlistItem) => {
            const itemId = wishlistItem.dataset.productId;
            const imageElement = wishlistItem.querySelector('.wishlist-item-image img');
            
            if (imageElement && itemId) {
                try {
                    const productImage = this.getProductImage(itemId);
                    if (productImage) {
                        imageElement.src = productImage;
                        console.log(`✅ Updated wishlist item image for product ${itemId}`);
                    }
                } catch (error) {
                    console.error(`❌ Error updating wishlist item image for product ${itemId}:`, error);
                }
            }
        });
    }

    /**
     * Update all product images on the page
     */
    async updateAllProductImages() {
        try {
            await this.updateCartItemsImages();
            await this.updateWishlistItemsImages();
            console.log('✅ All product images updated successfully');
        } catch (error) {
            console.error('❌ Error updating product images:', error);
        }
    }

    /**
     * Initialize the loader
     */
    async init() {
        try {
            await this.loadProducts();
            console.log('✅ ProductsImageLoader initialized successfully');
        } catch (error) {
            console.error('❌ ProductsImageLoader initialization failed:', error);
        }
    }
}

// Create global instance
window.productsImageLoader = new ProductsImageLoader();

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.productsImageLoader.init();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProductsImageLoader;
}
