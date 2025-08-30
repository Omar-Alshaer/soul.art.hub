// Home Featured Products Loader
(function() {
    async function loadFeaturedProducts() {
        try {
            const response = await fetch('products.json');
            const data = await response.json();
            const products = Array.isArray(data.products) ? data.products : [];

            // Robust featured selection
            let featured = products.filter(p => p.featured === true || p.featured === 'true' || (Array.isArray(p.tags) && p.tags.includes('featured')));
            
            // Fallback auto-selection by discount/rating
            if (featured.length === 0) {
                featured = products
                    .slice()
                    .sort((a, b) => {
                        const scoreA = (a.discount || 0) * 2 + (a.rating || 0);
                        const scoreB = (b.discount || 0) * 2 + (b.rating || 0);
                        return scoreB - scoreA;
                    })
                    .slice(0, 4);
            }

            // Limit displayed items
            featured = featured.slice(0, 4);
            
            renderFeaturedProducts(featured);
        } catch (err) {
            console.error('Failed to load featured products:', err);
        }
    }

    function renderFeaturedProducts(items) {
        const container = document.getElementById('featured-products');
        if (!container) return;

        container.innerHTML = items.map(p => {
            const hasDiscount = (p.discount || 0) > 0 && p.originalPrice && p.originalPrice > p.currentPrice;
            const originalPriceHtml = hasDiscount ? `<span class="original-price">EGP ${p.originalPrice}</span>` : '';
            
            // Left badges cluster
            const leftBadges = [
                hasDiscount ? '<span class="sale-badge">SALE</span>' : '',
                p.isBestSeller ? '<span class="best-seller-badge">BEST SELLER</span>' : '',
                p.isNew ? '<span class="new-badge">NEW</span>' : ''
            ].filter(Boolean).join('');

            // Top-right discount badge (separate element)
            const discountBadge = hasDiscount ? `<span class="discount-percentage">-${p.discount}%</span>` : '';

            const image = p.mainImage || 'https://via.placeholder.com/600x450/DFBC94/B53324?text=Product';
            const category = p.category ? p.category.charAt(0).toUpperCase() + p.category.slice(1) : 'Art Supply';

            return `
            <div class="featured-product-card">
                <div class="product-image-container">
                    <img src="${image}" alt="${escapeHtml(p.name)}" class="product-image">
                    <div class="product-overlay"></div>
                    <div class="product-badges">${leftBadges}</div>
                    ${discountBadge}
                    <div class="product-category category-badge">${category}</div>
                </div>
                
                <div class="product-details">
                    <h3 class="product-title">${escapeHtml(p.name)}</h3>
                    
                    <div class="product-price-container">
                        <span class="current-price">EGP ${p.currentPrice}</span>
                        ${originalPriceHtml}
                    </div>
                    
                    <a href="product.html?id=${p.id}" class="view-product-btn">
                        <span>View Product</span>
                    </a>
                </div>
            </div>`;
        }).join('');

        // Reveal animation
        container.classList.add('loaded');
    }

    function renderStars(rating) {
        const r = Math.round(rating || 0);
        const filledStars = '★'.repeat(Math.max(0, Math.min(5, r)));
        const emptyStars = '☆'.repeat(5 - Math.max(0, Math.min(5, r)));
        return filledStars + emptyStars;
    }

    function escapeHtml(str) {
        return String(str || '').replace(/[&<>"]+/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
    }

    document.addEventListener('DOMContentLoaded', loadFeaturedProducts);
})();
