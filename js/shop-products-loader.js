/**
 * Shop Products Loader - Loads products dynamically from products.json
 * This eliminates the need to manually write product HTML in shop.html
 */

class ShopProductsLoader {
    constructor() {
        this.productsContainer = null;
        this.products = [];
        this.filteredProducts = [];
        this.currentCategory = '';
        this.currentSort = '';
        this.currentSearch = '';
    }

    /**
     * Initialize products loading
     */
    async init() {
        this.findProductsContainer();
        if (this.productsContainer) {
            this.showLoadingState();
            await this.loadProducts();
            this.setupEventListeners();
            this.renderProducts();
        } else {
            console.error('Products container not found');
        }
    }

    /**
     * Find the products container
     */
    findProductsContainer() {
        this.productsContainer = document.getElementById('products-grid');
    }

    /**
     * Load products from products.json
     */
    async loadProducts() {
        try {
            const response = await fetch('products.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.products = data.products || [];
            this.filteredProducts = [...this.products];
            
            console.log(`✅ Loaded ${this.products.length} products from products.json`);
            
        } catch (error) {
            console.error('❌ Error loading products:', error);
            this.showErrorMessage('Failed to load products. Please try again later.');
        }
    }

    /**
     * Setup event listeners for filters and search
     */
    setupEventListeners() {
        // Category filter
        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.currentCategory = e.target.value;
                this.applyFilters();
            });
        }

        // Sort filter
        const sortFilter = document.getElementById('sort-filter');
        if (sortFilter) {
            sortFilter.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.applyFilters();
            });
        }

        // Offers filter
        const offersFilter = document.getElementById('offers-filter');
        if (offersFilter) {
            offersFilter.addEventListener('change', (e) => {
                this.applyFilters();
            });
        }

        // Search input
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.currentSearch = e.target.value.toLowerCase();
                this.applyFilters();
            });
        }

        // Clear filters button
        const clearFiltersBtn = document.getElementById('clear-filters');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                this.clearFilters();
            });
        }
    }

    /**
     * Apply all filters and search
     */
    applyFilters() {
        this.filteredProducts = this.products.filter(product => {
            // Category filter
            if (this.currentCategory && product.category !== this.currentCategory) {
                return false;
            }

            // Search filter
            if (this.currentSearch) {
                const searchTerm = this.currentSearch.toLowerCase();
                const matchesName = product.name.toLowerCase().includes(searchTerm);
                const matchesDescription = product.shortDescription.toLowerCase().includes(searchTerm);
                if (!matchesName && !matchesDescription) {
                    return false;
                }
            }

            // Offers filter
            const offersFilter = document.getElementById('offers-filter');
            if (offersFilter && offersFilter.value) {
                if (offersFilter.value === 'on-sale' && product.discount === 0) {
                    return false;
                }
                if (offersFilter.value === 'new' && !product.isNew) {
                    return false;
                }
            }

            return true;
        });

        // Apply sorting
        this.applySorting();
        
        // Render filtered products
        this.renderProducts();
    }

    /**
     * Apply sorting to filtered products
     */
    applySorting() {
        if (!this.currentSort) return;

        this.filteredProducts.sort((a, b) => {
            switch (this.currentSort) {
                case 'price-low':
                    return a.currentPrice - b.currentPrice;
                case 'price-high':
                    return b.currentPrice - a.currentPrice;
                case 'name-asc':
                    return a.name.localeCompare(b.name);
                case 'name-desc':
                    return b.name.localeCompare(a.name);
                case 'rating':
                    return b.rating - a.rating;
                case 'newest':
                    return b.id - a.id;
                default:
                    return 0;
            }
        });
    }

    /**
     * Clear all filters
     */
    clearFilters() {
        // Reset filter values
        const categoryFilter = document.getElementById('category-filter');
        const sortFilter = document.getElementById('sort-filter');
        const offersFilter = document.getElementById('offers-filter');
        const searchInput = document.getElementById('search-input');

        if (categoryFilter) categoryFilter.value = '';
        if (sortFilter) sortFilter.value = '';
        if (offersFilter) offersFilter.value = '';
        if (searchInput) searchInput.value = '';

        // Reset filter state
        this.currentCategory = '';
        this.currentSort = '';
        this.currentSearch = '';

        // Show all products
        this.filteredProducts = [...this.products];
        this.renderProducts();
    }

    /**
     * Show loading state
     */
    showLoadingState() {
        if (this.productsContainer) {
            this.productsContainer.innerHTML = `
                <div class="loading-products">
                    <div class="loading-spinner"></div>
                    <p>Loading amazing products...</p>
                    <div class="loading-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            `;
        }
    }

    /**
     * Render products to the container
     */
    renderProducts() {
        if (!this.productsContainer) return;

        if (this.filteredProducts.length === 0) {
            this.productsContainer.innerHTML = `
                <div class="no-products">
                    <div class="no-products-icon">🔍</div>
                    <h3>No products found</h3>
                    <p>Try adjusting your filters or search terms.</p>
                    <button class="btn btn-primary" onclick="this.clearFilters()">Clear Filters</button>
                </div>
            `;
            return;
        }

        const productsHTML = this.filteredProducts.map(product => this.createProductCard(product)).join('');
        this.productsContainer.innerHTML = productsHTML;

        // Update product count
        this.updateProductCount();
        
        // Initialize product functionality
        this.initializeProductFunctionality();
    }

    /**
     * Create HTML for a single product card
     */
    createProductCard(product) {
        const discountPercentage = product.discount > 0 ? `-${product.discount}%` : '';
        const originalPrice = product.discount > 0 ? `<span class="original-price">EGP ${product.originalPrice}</span>` : '';
        
        // Determine badges based on new properties
        let badges = '';
        if (product.discount > 0) {
            badges += `<span class="sale-badge">SALE</span>`;
            if (discountPercentage) {
                badges += `<span class="discount-percentage">${discountPercentage}</span>`;
            }
        }
        if (product.isNew) {
            badges += `<span class="new-badge">NEW</span>`;
        }
        if (product.isBestSeller) {
            badges += `<span class="best-seller-badge">BEST SELLER</span>`;
        }

        // Create stars based on rating
        const stars = this.createStars(product.rating);

        return `
            <a href="product.html?id=${product.id}" class="product-card-link">
                <div class="product-card" data-category="${product.category}" data-price="${product.currentPrice}" data-offer="${product.discount > 0 ? 'on-sale' : ''}">
                    <div class="product-image">
                        <img src="${product.mainImage}" alt="${product.name}" loading="lazy">
                        <div class="product-badges">
                            ${badges}
                        </div>
                    </div>
                    <div class="product-info">
                        <h3 class="product-title">${product.name}</h3>
                        <div class="product-rating">
                            <div class="stars">${stars}</div>
                            <span class="rating-count">(${product.reviewsCount})</span>
                        </div>
                        <div class="product-price">
                            <span class="current-price">EGP ${product.currentPrice}</span>
                            ${originalPrice}
                        </div>
                        <div class="product-actions">
                            <button class="btn btn-primary add-to-cart" 
                                    data-id="${product.id}" 
                                    data-name="${product.name}" 
                                    data-price="${product.currentPrice}"
                                    data-image="${product.mainImage}">
                                🛒 Add to Cart
                            </button>
                            <button class="btn btn-outline wishlist-btn" 
                                    data-id="${product.id}" 
                                    data-name="${product.name}" 
                                    data-price="${product.currentPrice}"
                                    data-image="${product.mainImage}">
                                ♡
                            </button>
                        </div>
                    </div>
                </div>
            </a>
        `;
    }

    /**
     * Create stars HTML based on rating
     */
    createStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) {
            stars += '⭐';
        }
        if (hasHalfStar) {
            stars += '⭐';
        }
        for (let i = 0; i < emptyStars; i++) {
            stars += '☆';
        }
        
        return stars;
    }

    /**
     * Update product count display
     */
    updateProductCount() {
        const countElement = document.querySelector('.products-count');
        if (countElement) {
            countElement.textContent = `${this.filteredProducts.length} products`;
        }
    }

    /**
     * Initialize product functionality after rendering
     */
    initializeProductFunctionality() {
        // Add to cart functionality
        const addToCartButtons = document.querySelectorAll('.add-to-cart');
        addToCartButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const productId = button.dataset.id;
                const productName = button.dataset.name;
                const productPrice = parseFloat(button.dataset.price);
                const productImage = button.dataset.image;
                
                // Add to cart using cart manager
                if (window.cartManager && window.cartManager.addProductToCart) {
                    const success = window.cartManager.addProductToCart({
                        id: productId,
                        name: productName,
                        price: productPrice,
                        image: productImage,
                        quantity: 1
                    });
                    
                    if (success) {
                        // Show success feedback
                        button.textContent = '✅ Added!';
                        button.style.background = '#27ae60';
                        setTimeout(() => {
                            button.textContent = '🛒 Add to Cart';
                            button.style.background = '';
                        }, 2000);
                    }
                } else {
                    console.error('Cart manager not available');
                }
            });
        });

        // Wishlist functionality
        const wishlistButtons = document.querySelectorAll('.wishlist-btn');
        wishlistButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const productId = button.dataset.id;
                const productName = button.dataset.name;
                const productPrice = parseFloat(button.dataset.price);
                const productImage = button.dataset.image;
                
                // Add to wishlist using wishlist manager
                if (window.wishlistManager && window.wishlistManager.addToWishlist) {
                    window.wishlistManager.addToWishlist({
                        id: productId,
                        name: productName,
                        price: productPrice,
                        image: productImage
                    });
                    
                    // Show success feedback
                    button.textContent = '❤️';
                    button.style.background = '#e74c3c';
                    button.style.color = 'white';
                    setTimeout(() => {
                        button.textContent = '♡';
                        button.style.background = '';
                        button.style.color = '';
                    }, 2000);
                } else {
                    console.error('Wishlist manager not available');
                }
            });
        });
    }

    /**
     * Show error message
     */
    showErrorMessage(message) {
        if (this.productsContainer) {
            this.productsContainer.innerHTML = `
                <div class="error-message">
                    <div class="error-icon">❌</div>
                    <h3>Error Loading Products</h3>
                    <p>${message}</p>
                    <button class="btn btn-primary" onclick="location.reload()">Retry</button>
                </div>
            `;
        }
    }
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const productsLoader = new ShopProductsLoader();
    productsLoader.init();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShopProductsLoader;
}
