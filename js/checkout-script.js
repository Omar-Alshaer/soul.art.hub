// Checkout Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeCheckout();
    initializeTheme();
    loadPromoCodeFromStorage(); // Load promo code from storage on page load
});

// Initialize checkout functionality
function initializeCheckout() {
    displayCheckoutItems();
    updateOrderSummary();
    console.log('✅ Order summary initialized on page load');
    initializeFormValidation();
    
    // Add event listeners
    document.getElementById('checkout-form').addEventListener('submit', handleCheckoutSubmit);
    
    // Promo code functionality
    const applyPromoBtn = document.getElementById('apply-promo');
    if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', applyPromoCode);
    }
    
    // Governorate change listener for shipping calculation
    const governorateSelect = document.getElementById('customer-governorate');
    if (governorateSelect) {
        governorateSelect.addEventListener('change', function() {
            console.log('🏛️ Governorate changed to:', this.value);
            // Force update order summary with new shipping
            setTimeout(() => {
                updateOrderSummary();
                console.log('✅ Order summary updated after governorate change');
                
                // Also update the shipping display immediately
                const shippingElement = document.getElementById('checkout-shipping');
                if (shippingElement) {
                    const newShipping = calculateShippingForGovernorate(this.value);
                    shippingElement.textContent = `EGP ${newShipping.toFixed(0)}`;
                    console.log('🚚 Shipping display updated immediately:', newShipping);
                }
            }, 100);
        });
        console.log('✅ Governorate change listener added');
    } else {
        console.log('❌ Governorate select not found');
    }
    
    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

// Display checkout items
function displayCheckoutItems() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const checkoutItemsContainer = document.getElementById('checkout-items');
    
    if (!cart || cart.length === 0) {
        checkoutItemsContainer.innerHTML = '<p class="no-items">No items in cart</p>';
        return;
    }
    
    checkoutItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        const checkoutItem = createCheckoutItemElement(item);
        checkoutItemsContainer.appendChild(checkoutItem);
    });
    
    // Update product images from products.json if available
    if (window.productsImageLoader) {
        setTimeout(() => {
            updateCheckoutItemImages();
        }, 100);
    }
}

// Update checkout item images from products.json
function updateCheckoutItemImages() {
    const checkoutItems = document.querySelectorAll('.checkout-item');
    
    checkoutItems.forEach(async (checkoutItem) => {
        const itemName = checkoutItem.querySelector('h4').textContent;
        const imageElement = checkoutItem.querySelector('.checkout-item-image img');
        
        if (imageElement) {
            // Try to find product by name in products.json
            const products = await window.productsImageLoader.loadProducts();
            const product = products.find(p => p.name === itemName);
            
            if (product && product.mainImage) {
                imageElement.src = product.mainImage;
                console.log(`✅ Updated checkout item image for: ${itemName}`);
            }
        }
    });
}

// Create checkout item element
function createCheckoutItemElement(item) {
    const checkoutItem = document.createElement('div');
    checkoutItem.className = 'checkout-item';
    
    checkoutItem.innerHTML = `
        <div class="checkout-item-image">
            <img src="https://via.placeholder.com/80x80/DFBC94/B53324?text=${item.name.split(' ')[0]}" alt="${item.name}">
        </div>
        <div class="checkout-item-details">
            <h4>${item.name}</h4>
            <p class="checkout-item-price">EGP ${item.price}</p>
        </div>
        <div class="checkout-item-quantity">
            Qty: ${item.quantity}
        </div>
        <div class="checkout-item-total">
            EGP ${(item.price * item.quantity).toFixed(0)}
        </div>
    `;
    
    return checkoutItem;
}

// Global variables for promo code
let appliedPromoCode = null;
let promoDiscount = 0;
let promoCodeData = null; // Store full promo code data

// Update order summary
function updateOrderSummary() {
    console.log('🔄 Updating order summary...');
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    console.log('🛒 Cart items:', cart.length, 'Subtotal:', subtotal);
    
    // Calculate shipping based on governorate
    const governorateSelect = document.getElementById('customer-governorate');
    let shipping = 60; // Default shipping for northern governorates
    
    if (governorateSelect && governorateSelect.value) {
        const governorate = governorateSelect.value;
        shipping = calculateShippingForGovernorate(governorate);
        console.log('🚚 Shipping calculated for', governorate, ':', shipping);
    } else {
        console.log('🏛️ No governorate selected, using default shipping:', shipping);
    }
    
    // Apply promo discount
    const total = subtotal + shipping - promoDiscount;
    
    console.log('💰 Final calculations:', {
        subtotal: subtotal,
        shipping: shipping,
        promoDiscount: promoDiscount,
        total: total
    });
    
    document.getElementById('checkout-subtotal').textContent = `EGP ${subtotal.toFixed(0)}`;
    document.getElementById('checkout-shipping').textContent = `EGP ${shipping.toFixed(0)}`;
    document.getElementById('checkout-total').textContent = `EGP ${total.toFixed(0)}`;
    
    console.log('📊 Order summary updated - Subtotal:', subtotal, 'Shipping:', shipping, 'Total:', total);
    
    // Show/hide discount container
    const discountContainer = document.getElementById('checkout-discount-container');
    const discountElement = document.getElementById('checkout-discount');
    
    if (promoDiscount > 0) {
        discountContainer.style.display = 'flex';
        discountElement.textContent = `-EGP ${promoDiscount.toFixed(0)} (${appliedPromoCode})`;
        console.log('🎫 Discount displayed:', promoDiscount, appliedPromoCode);
    } else {
        discountContainer.style.display = 'none';
        console.log('ℹ️ No discount to display');
    }
}

// Calculate shipping for governorate
function calculateShippingForGovernorate(governorate) {
    console.log('🚚 Calculating shipping for governorate:', governorate);
    
    if (!governorate) {
        console.log('🏛️ No governorate provided, returning default shipping: 60 EGP');
        return 60; // Default shipping for Cairo/Giza
    }
    
    // Northern governorates - 60 EGP
    const northernGovernorates = [
        'Cairo', 'Giza', 'Alexandria', 'Dakahlia', 'Red Sea', 'Beheira', 
        'Fayoum', 'Gharbiya', 'Ismailia', 'Menoufia', 'Qaliubiya', 
        'New Valley', 'Suez', 'Port Said', 'Damietta', 'Sharkia', 
        'North Sinai', 'South Sinai'
    ];
    
    // Southern governorates - 90 EGP
    const southernGovernorates = [
        'Minya', 'Assiut', 'Beni Suef', 'Sohag', 'Qena', 'Kafr Al sheikh', 
        'Matrouh', 'Luxor', 'Aswan'
    ];
    
    if (northernGovernorates.includes(governorate)) {
        console.log('🏛️ Northern governorate detected, shipping: 60 EGP');
        return 60;
    } else if (southernGovernorates.includes(governorate)) {
        console.log('🏛️ Southern governorate detected, shipping: 90 EGP');
        return 90;
    } else {
        console.log('🏛️ Unknown governorate, returning default shipping: 60 EGP');
        return 60; // Default to northern shipping
    }
}

// Apply promo code
async function applyPromoCode() {
    const promoInput = document.getElementById('promo-code');
    const promoMessage = document.getElementById('promo-message');
    const promoCode = promoInput.value.trim().toUpperCase();
    
    if (!promoCode) {
        showPromoMessage('Please enter a promo code', 'error');
        return;
    }
    
    try {
        // Load promo codes from JSON file
        const response = await fetch('promo-codes.json');
        if (!response.ok) {
            throw new Error('Failed to load promo codes');
        }
        
        const promoData = await response.json();
        const foundPromoCode = promoData.promo_codes.find(code => code.code === promoCode);
        
        if (!foundPromoCode) {
            showPromoMessage('Invalid promo code', 'error');
            clearPromoCode();
            return;
        }
        
        // Check if promo code is still valid
        const currentDate = new Date();
        const validUntil = new Date(foundPromoCode.valid_until);
        
        if (currentDate > validUntil) {
            showPromoMessage('Promo code has expired', 'error');
            clearPromoCode();
            return;
        }
        
        // Check usage limit
        if (foundPromoCode.used_count >= foundPromoCode.usage_limit) {
            showPromoMessage('Promo code usage limit reached', 'error');
            clearPromoCode();
            return;
        }
        
        // Check minimum order amount
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        if (subtotal < foundPromoCode.min_order) {
            showPromoMessage(`Minimum order amount: EGP ${foundPromoCode.min_order}`, 'error');
            clearPromoCode();
            return;
        }
        
        // Calculate discount
        const discountAmount = (subtotal * foundPromoCode.discount_percentage) / 100;
        const finalDiscount = Math.min(discountAmount, foundPromoCode.max_discount);
        
        // Apply promo code
        appliedPromoCode = promoCode;
        promoDiscount = finalDiscount;
        promoCodeData = foundPromoCode; // Store full data
        
        console.log('✅ Promo code applied:', {
            code: promoCode,
            discount: finalDiscount,
            data: foundPromoCode
        });
        
        // Save to localStorage for persistence
        localStorage.setItem('appliedPromoCode', promoCode);
        localStorage.setItem('promoDiscount', finalDiscount.toString());
        localStorage.setItem('promoCodeData', JSON.stringify(foundPromoCode));
        
        showPromoMessage(`Promo code applied! ${foundPromoCode.discount_percentage}% off (max: EGP ${foundPromoCode.max_discount})`, 'success');
        
        // Update order summary
        updateOrderSummary();
        console.log('✅ Order summary updated after applying promo code');
        
        // Disable input and button
        promoInput.disabled = true;
        document.getElementById('apply-promo').disabled = true;
        console.log('✅ Promo input and apply button disabled');
        
        // Add remove promo code button
        addRemovePromoButton();
        
    } catch (error) {
        console.error('Error applying promo code:', error);
        showPromoMessage('Error applying promo code. Please try again.', 'error');
        clearPromoCode();
    }
}

// Clear promo code
function clearPromoCode() {
    console.log('🧹 Clearing promo code...');
    appliedPromoCode = null;
    promoDiscount = 0;
    promoCodeData = null;
    
    // Clear localStorage
    localStorage.removeItem('appliedPromoCode');
    localStorage.removeItem('promoDiscount');
    localStorage.removeItem('promoCodeData');
    
    // Reset input and button
    const promoInput = document.getElementById('promo-code');
    const applyBtn = document.getElementById('apply-promo');
    
    if (promoInput) {
        promoInput.disabled = false;
        promoInput.value = '';
        console.log('✅ Promo input reset');
    }
    
    if (applyBtn) {
        applyBtn.disabled = false;
        console.log('✅ Apply button reset');
    }
    
    // Remove remove button if exists
    const removeBtn = document.querySelector('.remove-promo-btn');
    if (removeBtn) {
        removeBtn.remove();
        console.log('✅ Remove button removed');
    }
    
    // Update order summary
    updateOrderSummary();
    console.log('✅ Order summary updated after clearing promo code');
    
    // Clear message
    const promoMessage = document.getElementById('promo-message');
    if (promoMessage) {
        promoMessage.textContent = '';
        promoMessage.className = 'promo-message';
    }
}

// Add remove promo code button
function addRemovePromoButton() {
    const promoSection = document.querySelector('.promo-code-input');
    if (!promoSection) {
        console.log('❌ Promo section not found');
        return;
    }
    
    console.log('🔍 Looking for existing remove button...');
    
    // Remove existing remove button if any
    const existingRemoveBtn = promoSection.querySelector('.remove-promo-btn');
    if (existingRemoveBtn) {
        existingRemoveBtn.remove();
        console.log('🗑️ Existing remove button removed');
    }
    
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-danger remove-promo-btn';
    removeBtn.textContent = '❌ Remove';
    removeBtn.style.cssText = `
        background: #dc2626;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 8px;
        font-size: 0.9rem;
        cursor: pointer;
        transition: all 0.3s ease;
        margin-left: 0.5rem;
    `;
    
    removeBtn.addEventListener('click', function() {
        console.log('🗑️ Remove promo code button clicked');
        clearPromoCode();
    });
    
    promoSection.appendChild(removeBtn);
    console.log('✅ Remove promo code button added to promo section');
}

// Load promo code from localStorage on page load
function loadPromoCodeFromStorage() {
    console.log('📂 Loading promo code from localStorage...');
    
    const savedPromoCode = localStorage.getItem('appliedPromoCode');
    const savedPromoDiscount = localStorage.getItem('promoDiscount');
    const savedPromoCodeData = localStorage.getItem('promoCodeData');
    
    console.log('📋 Saved promo data:', {
        code: savedPromoCode,
        discount: savedPromoDiscount,
        data: savedPromoCodeData
    });
    
    if (savedPromoCode && savedPromoDiscount && savedPromoCodeData) {
        appliedPromoCode = savedPromoCode;
        promoDiscount = parseFloat(savedPromoDiscount);
        promoCodeData = JSON.parse(savedPromoCodeData);
        
        console.log('✅ Promo code loaded from storage:', {
            code: appliedPromoCode,
            discount: promoDiscount,
            data: promoCodeData
        });
        
        // Disable input and button
        const promoInput = document.getElementById('promo-code');
        const applyBtn = document.getElementById('apply-promo');
        
        if (promoInput) {
            promoInput.value = savedPromoCode;
            promoInput.disabled = true;
            console.log('✅ Promo input disabled and filled');
        }
        
        if (applyBtn) {
            applyBtn.disabled = true;
            console.log('✅ Apply button disabled');
        }
        
        // Add remove button
        addRemovePromoButton();
        
        // Update order summary
        updateOrderSummary();
        console.log('✅ Order summary updated after loading promo code from storage');
    } else {
        console.log('ℹ️ No saved promo code found in localStorage');
    }
}

// Show promo message
function showPromoMessage(message, type) {
    const promoMessage = document.getElementById('promo-message');
    promoMessage.textContent = message;
    promoMessage.className = `promo-message ${type}`;
    
    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            promoMessage.textContent = '';
            promoMessage.className = 'promo-message';
        }, 5000);
    }
}

// Initialize form validation
function initializeFormValidation() {
    const form = document.getElementById('checkout-form');
    const inputs = form.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
    
    // Add form submit handler
    form.addEventListener('submit', handleFormSubmit);
}

// Validate individual field
function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    const fieldName = field.name;
    
    let isValid = true;
    let errorMessage = '';
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
    }
    
    // Phone validation
    if (fieldName === 'phone' && value) {
        const phoneRegex = /^01[0-9]{9}$/;
        if (!phoneRegex.test(value.replace(/\s/g, ''))) {
            isValid = false;
            errorMessage = 'Please enter a valid Egyptian phone number starting with 01 (e.g., 01283548248)';
        }
    }
    
    // Email validation
    if (fieldName === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address';
        }
    }
    
    // Show/hide error
    if (!isValid) {
        showFieldError(field, errorMessage);
    } else {
        clearFieldError(event);
    }
    
    return isValid;
}

// Show field error
function showFieldError(field, message) {
    // Remove existing error
    clearFieldError({ target: field });
    
    // Create error element
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    errorElement.style.cssText = `
        color: #ff6b6b;
        font-size: 0.875rem;
        margin-top: 0.25rem;
        animation: slideInDown 0.3s ease-out;
    `;
    
    // Insert error after field
    field.parentNode.appendChild(errorElement);
    
    // Add error styling to field
    field.style.borderColor = '#ff6b6b';
}

// Clear field error
function clearFieldError(event) {
    const field = event.target;
    const errorElement = field.parentNode.querySelector('.field-error');
    
    if (errorElement) {
        errorElement.remove();
    }
    
    field.style.borderColor = '';
}

// Handle checkout form submission
function handleCheckoutSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('.submit-order-btn');
    const formData = new FormData(form);
    
    // Show loading state
    if (window.formsHandler && submitBtn) {
        window.formsHandler.showLoadingState(submitBtn, true);
    }
    
    // Validate only required fields
    const requiredInputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    requiredInputs.forEach(input => {
        if (!validateField({ target: input })) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        // Hide loading state on validation error
        if (window.formsHandler && submitBtn) {
            window.formsHandler.showLoadingState(submitBtn, false);
        }
        showPromoMessage('Please fix the errors above', 'error');
        return;
    }
    
    // Collect customer information
    const customerInfo = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        governorate: formData.get('governorate'),
        address: formData.get('address'),
        notes: formData.get('notes')
    };
    
    // Get cart data
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Calculate order totals
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = calculateShippingForGovernorate(customerInfo.governorate);
    const total = subtotal + shipping - promoDiscount;
    
    // Fill hidden fields with order details
    document.getElementById('order-items').value = JSON.stringify(cart.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        total: item.price * item.quantity
    })));
    document.getElementById('order-subtotal').value = `EGP ${subtotal.toFixed(2)}`;
    document.getElementById('order-shipping').value = `EGP ${shipping.toFixed(2)}`;
    document.getElementById('order-discount').value = promoDiscount > 0 ? `EGP ${promoDiscount.toFixed(2)}` : 'EGP 0.00';
    document.getElementById('order-total').value = `EGP ${total.toFixed(2)}`;
    document.getElementById('order-receipt-number').value = generateOrderId();
    
    // Create order
    const order = {
        id: generateOrderId(),
        customer: {
            name: customerInfo.name || 'Not provided',
            phone: customerInfo.phone || 'Not provided',
            email: customerInfo.email || 'Not provided',
            governorate: customerInfo.governorate || 'Not specified',
            address: customerInfo.address || 'Not provided',
            notes: customerInfo.notes || ''
        },
        items: cart || [],
        orderDate: new Date().toISOString(),
        status: 'pending',
        appliedPromoCode: appliedPromoCode || 'None',
        promoCode: appliedPromoCode || 'None', // Add both keys for compatibility
        promoDiscount: promoDiscount || 0,
        promoCodeData: promoCodeData || null,
        shipping: shipping || 60,
        subtotal: subtotal || 0,
        total: total || 0
    };
    
    // Save order to localStorage with consistent keys
    localStorage.setItem('lastOrder', JSON.stringify(order));
    localStorage.setItem('lastOrderData', JSON.stringify(order)); // Also save with alternative key
    console.log('💾 Order saved to localStorage with both keys:', order);
    
    // Submit to Formspree if forms handler is available
    // BUT ONLY if we're not already submitting via forms-handler.js
    if (window.formsHandler && !window.orderSubmitted) {
        try {
            console.log('📤 Submitting order to Formspree...');
            // Ensure all order data is complete before submission
            const completeOrder = {
                ...order,
                customer: {
                    ...order.customer,
                    governorate: order.customer.governorate || 'Not specified'
                },
                shipping: order.shipping || 60,
                promoCode: order.appliedPromoCode || 'None',
                promoDiscount: order.promoDiscount || 0
            };
            console.log('📋 Complete order data for Formspree:', completeOrder);
            window.formsHandler.submitOrderToFormspree(completeOrder);
            console.log('✅ Order submitted to Formspree successfully');
            
            // Mark as submitted to prevent double submission
            window.orderSubmitted = true;
        } catch (error) {
            console.error('❌ Error submitting to Formspree:', error);
            // Continue with redirect even if Formspree fails
        }
    } else {
        console.log('ℹ️ Forms handler not available or order already submitted, skipping Formspree submission');
    }
    
    // DON'T clear cart and promo data yet - wait until after confirmation page loads
    console.log('⏳ Keeping cart and promo data for confirmation page...');
    
    // Only clear cart count display, not the actual data
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = '0';
    }
    
    console.log('✅ Cart and promo data preserved for confirmation page');
    
    // Show success message
    showSuccessMessage('Order submitted successfully! Redirecting to confirmation...');
    
    // Hide loading state
    if (window.formsHandler && submitBtn) {
        window.formsHandler.showLoadingState(submitBtn, false);
        console.log('✅ Loading state hidden');
    }
    
    // Redirect to confirmation page
    console.log('🔄 Redirecting to confirmation page in 1.5 seconds...');
    setTimeout(() => {
        console.log('🚀 Redirecting now...');
        window.location.href = 'order-confirmation.html';
    }, 1500);
}

// Handle form submission
function handleFormSubmit(event) {
    event.preventDefault();
    
    // Validate only required fields
    const form = event.target;
    const requiredInputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    requiredInputs.forEach(input => {
        if (!validateField({ target: input })) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        showPromoMessage('Please fill in all required fields correctly.', 'error');
        return;
    }
    
    // Submit the order using the same logic as handleCheckoutSubmit
    const formData = new FormData(form);
    const submitBtn = form.querySelector('.submit-order-btn');
    
    // Show loading state
    if (window.formsHandler && submitBtn) {
        window.formsHandler.showLoadingState(submitBtn, true);
    }
    
    // Collect customer information
    const customerInfo = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        governorate: formData.get('governorate'),
        address: formData.get('address'),
        notes: formData.get('notes')
    };
    
    // Get cart data
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Calculate order totals
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = calculateShippingForGovernorate(customerInfo.governorate);
    const total = subtotal + shipping - promoDiscount;
    
    // Create order
    const order = {
        id: generateOrderId(),
        customer: {
            name: customerInfo.name || 'Not provided',
            phone: customerInfo.phone || 'Not provided',
            email: customerInfo.email || 'Not provided',
            governorate: customerInfo.governorate || 'Not specified',
            address: customerInfo.address || 'Not provided',
            notes: customerInfo.notes || ''
        },
        items: cart || [],
        orderDate: new Date().toISOString(),
        status: 'pending',
        appliedPromoCode: appliedPromoCode || 'None',
        promoCode: appliedPromoCode || 'None',
        promoDiscount: promoDiscount || 0,
        promoCodeData: promoCodeData || null,
        shipping: shipping || 60,
        subtotal: subtotal || 0,
        total: total || 0
    };
    
    // Save order to localStorage
    localStorage.setItem('lastOrder', JSON.stringify(order));
    localStorage.setItem('lastOrderData', JSON.stringify(order));
    console.log('💾 Order saved to localStorage:', order);
    
    // Submit to Formspree if available
    // BUT ONLY if we're not already submitting via forms-handler.js
    if (window.formsHandler && !window.orderSubmitted) {
        try {
            window.formsHandler.submitOrderToFormspree(order);
            console.log('✅ Order submitted to Formspree successfully');
            
            // Mark as submitted to prevent double submission
            window.orderSubmitted = true;
        } catch (error) {
            console.error('❌ Error submitting to Formspree:', error);
        }
    } else {
        console.log('ℹ️ Forms handler not available or order already submitted, skipping Formspree submission');
    }
    
    // DON'T clear cart and promo data yet - wait until after confirmation page loads
    console.log('⏳ Keeping cart and promo data for confirmation page...');
    
    // Only clear cart count display, not the actual data
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = '0';
    }
    
    console.log('✅ Cart and promo data preserved for confirmation page');
    
    // Show success message
    showSuccessMessage('Order submitted successfully! Redirecting to confirmation...');
    
    // Hide loading state
    if (window.formsHandler && submitBtn) {
        window.formsHandler.showLoadingState(submitBtn, false);
    }
    
    // Redirect to confirmation page
    setTimeout(() => {
        window.location.href = 'order-confirmation.html';
    }, 1500);
}

// Generate unique order ID
function generateOrderId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
            return `Soul-${timestamp}-${random}`;
}

// Show success message
function showSuccessMessage(message) {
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
        box-shadow: 0 5px 20px rgba(181, 51, 36, 0.3);
        font-weight: 700;
    `;
    
    document.body.appendChild(successMsg);
    
    // Remove after 3 seconds
    setTimeout(() => {
        successMsg.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (document.body.contains(successMsg)) {
                document.body.removeChild(successMsg);
            }
        }, 300);
    }, 3000);
}

// Theme management functions
function initializeTheme() {
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeToggle();
}

function toggleTheme() {
    let currentTheme = localStorage.getItem('theme') || 'light';
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    updateThemeToggle();
}

function updateThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const currentTheme = localStorage.getItem('theme') || 'light';
        themeToggle.setAttribute('data-theme', currentTheme);
    }
}

// Submit order
function submitOrder() {
    // Get form data and submit button
    const form = document.getElementById('checkout-form');
    const submitBtn = form.querySelector('.submit-order-btn');
    const formData = new FormData(form);
    
    // Show loading state
    if (window.formsHandler && submitBtn) {
        window.formsHandler.showLoadingState(submitBtn, true);
    }
    
    const customerData = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        governorate: formData.get('governorate'),
        address: formData.get('address'),
        notes: formData.get('notes') || ''
    };
    
    // Get cart data
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        // Hide loading state on error
        if (window.formsHandler && submitBtn) {
            window.formsHandler.showLoadingState(submitBtn, false);
        }
        showPromoMessage('Your cart is empty. Please add items before checkout.', 'error');
        return;
    }
    
    // Calculate totals
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = calculateShippingForGovernorate(customerData.governorate);
    const total = subtotal + shipping - promoDiscount;
    
    // Create order object with complete promo code data
    const orderData = {
        id: generateOrderId(),
        customer: {
            name: customerData.name || 'Not provided',
            phone: customerData.phone || 'Not provided',
            email: customerData.email || 'Not provided',
            governorate: customerData.governorate || 'Not specified',
            address: customerData.address || 'Not provided',
            notes: customerData.notes || ''
        },
        items: cart || [],
        subtotal: subtotal || 0,
        shipping: shipping || 60,
        promoCode: appliedPromoCode || 'None',
        appliedPromoCode: appliedPromoCode || 'None', // Add both keys for compatibility
        promoDiscount: promoDiscount || 0,
        promoCodeData: promoCodeData || null,
        total: total || 0,
        timestamp: new Date().toISOString(),
        status: 'pending'
    };
    
    // Save order to localStorage with consistent keys
    localStorage.setItem('lastOrder', JSON.stringify(orderData));
    localStorage.setItem('lastOrderData', JSON.stringify(orderData)); // Also save with alternative key
    console.log('💾 Order saved to localStorage with both keys:', orderData);
    
    // Update hidden form fields for API submission
    updateHiddenFormFields(orderData);
    
    // Submit to Formspree if forms handler is available
    if (window.formsHandler) {
        try {
            console.log('📤 Submitting order to Formspree...');
            // Ensure all order data is complete before submission
            const completeOrderData = {
                ...orderData,
                customer: {
                    ...orderData.customer,
                    governorate: orderData.customer.governorate || 'Not specified'
                },
                shipping: orderData.shipping || 60,
                promoCode: orderData.promoCode || 'None',
                promoDiscount: orderData.promoDiscount || 0
            };
            console.log('📋 Complete order data for Formspree:', completeOrderData);
            window.formsHandler.submitOrderToFormspree(completeOrderData);
            console.log('✅ Order submitted to Formspree successfully');
        } catch (error) {
            console.error('❌ Error submitting to Formspree:', error);
            // Continue with redirect even if Formspree fails
        }
    } else {
        console.log('ℹ️ Forms handler not available, skipping Formspree submission');
    }
    
    // Clear cart and promo data
    console.log('🧹 Clearing cart and promo data...');
    
    // Clear cart
    localStorage.removeItem('cart');
    console.log('🗑️ Cart cleared');
    
    // Clear promo code data
    localStorage.removeItem('appliedPromoCode');
    localStorage.removeItem('promoDiscount');
    localStorage.removeItem('promoCodeData');
    console.log('🎫 Promo code data cleared');
    
    // Clear any other related data
    localStorage.removeItem('cartTotal');
    localStorage.removeItem('cartCount');
    console.log('📊 Cart totals cleared');
    
    // Reset global variables
    appliedPromoCode = null;
    promoDiscount = 0;
    promoCodeData = null;
    console.log('🔄 Global promo variables reset');
    
    console.log('✅ All cart and promo data cleared successfully');
    
    // Show success message
    showSuccessMessage('Order submitted successfully! Redirecting to confirmation...');
    
    // Hide loading state
    if (window.formsHandler && submitBtn) {
        window.formsHandler.showLoadingState(submitBtn, false);
        console.log('✅ Loading state hidden');
    }
    
    // Redirect to confirmation page
    console.log('🔄 Redirecting to confirmation page in 1.5 seconds...');
    setTimeout(() => {
        console.log('🚀 Redirecting now...');
        window.location.href = 'order-confirmation.html';
    }, 1500);
}

// Update hidden form fields for API submission
function updateHiddenFormFields(orderData) {
    // Update hidden fields with complete order data
    const hiddenFields = {
        'order-items': JSON.stringify(orderData.items.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity,
            image: item.image || ''
        }))),
        'order-subtotal': `EGP ${orderData.subtotal.toFixed(0)}`,
        'order-shipping': `EGP ${orderData.shipping.toFixed(0)}`,
        'order-discount': orderData.promoDiscount > 0 ? `EGP ${orderData.promoDiscount.toFixed(0)}` : 'EGP 0',
        'order-total': `EGP ${orderData.total.toFixed(0)}`,
        'order-receipt-number': orderData.id
    };
    
    // Update each hidden field
    Object.keys(hiddenFields).forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.value = hiddenFields[fieldId];
        }
    });
    
    // Add additional hidden fields for promo code details
    if (orderData.promoCodeData) {
        const promoFields = {
            'promo-code-applied': orderData.promoCode,
            'promo-discount-percentage': orderData.promoCodeData.discount_percentage.toString(),
            'promo-max-discount': orderData.promoCodeData.max_discount.toString(),
            'promo-description': orderData.promoCodeData.description || ''
        };
        
        Object.keys(promoFields).forEach(fieldName => {
            let field = document.getElementById(fieldName);
            if (!field) {
                // Create hidden field if it doesn't exist
                field = document.createElement('input');
                field.type = 'hidden';
                field.id = fieldName;
                field.name = fieldName;
                document.getElementById('checkout-form').appendChild(field);
            }
            field.value = promoFields[fieldName];
        });
    }
}
