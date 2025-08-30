// Order Confirmation Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    console.log('🌐 DOM loaded, starting confirmation page initialization...');
    initializeConfirmation();
    initializeTheme();
    console.log('✅ Confirmation page setup complete');
});

// Initialize confirmation functionality
function initializeConfirmation() {
    console.log('🚀 Initializing confirmation page...');
    
    // Add a small delay to ensure DOM is fully loaded
    setTimeout(() => {
        console.log('⏰ Delay completed, initializing components...');
        displayOrderDetails();
        initializePrintFunctionality();
        
        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', toggleTheme);
            console.log('✅ Theme toggle event listener added');
        } else {
            console.log('❌ Theme toggle not found');
        }
        
        console.log('✅ Confirmation page initialized');
    }, 100);
}

// Display order details
function displayOrderDetails() {
    console.log('🔍 Looking for order data in localStorage...');
    
    // Try multiple possible keys for order data
    console.log('🔍 Searching for order data in localStorage...');
    console.log('🔑 Available keys:', Object.keys(localStorage));
    
    // Try to parse lastOrder first
    let lastOrderData = null;
    try {
        const lastOrderRaw = localStorage.getItem('lastOrder');
        if (lastOrderRaw) {
            lastOrderData = JSON.parse(lastOrderRaw);
            console.log('✅ Successfully parsed lastOrder:', lastOrderData);
        } else {
            console.log('ℹ️ No lastOrder found in localStorage');
        }
    } catch (error) {
        console.error('❌ Error parsing lastOrder:', error);
    }
    
    // Try to parse lastOrderData
    let lastOrderDataAlt = null;
    try {
        const lastOrderDataRaw = localStorage.getItem('lastOrderData');
        if (lastOrderDataRaw) {
            lastOrderDataAlt = JSON.parse(lastOrderDataRaw);
            console.log('✅ Successfully parsed lastOrderData:', lastOrderDataAlt);
        } else {
            console.log('ℹ️ No lastOrderData found in localStorage');
        }
    } catch (error) {
        console.error('❌ Error parsing lastOrderData:', error);
    }
    
    // Also check for cart data as fallback
    let cartData = null;
    try {
        const cartRaw = localStorage.getItem('cart');
        if (cartRaw) {
            cartData = JSON.parse(cartRaw);
            console.log('✅ Successfully parsed cart data:', cartData);
        }
    } catch (error) {
        console.error('❌ Error parsing cart data:', error);
    }
    
    let orderData = lastOrderData || lastOrderDataAlt || null;
    
    console.log('📋 Final order data:', orderData);
    console.log('🔍 Data source:', {
        fromLastOrder: !!lastOrderData,
        fromLastOrderData: !!lastOrderDataAlt,
        final: !!orderData
    });
    
    // If still no data, try to get from cart
    if (!orderData) {
        console.log('🛒 No order data found, checking cart...');
        let cart = cartData || null;
        
        if (!cart) {
            try {
                const cartRaw = localStorage.getItem('cart');
                if (cartRaw) {
                    cart = JSON.parse(cartRaw);
                    console.log('✅ Successfully parsed cart:', cart);
                }
            } catch (error) {
                console.error('❌ Error parsing cart:', error);
                cart = [];
            }
        }
        
        console.log('🛒 Cart data found:', cart);
        
        if (cart && cart.length > 0) {
            console.log('🛒 Found cart data, creating basic order data');
            const subtotal = cart.reduce((total, item) => {
                const itemPrice = parseFloat(item.price || 0);
                const itemQuantity = parseInt(item.quantity || 1);
                const itemTotal = itemPrice * itemQuantity;
                console.log(`📦 Cart item: ${item.name}, Price: ${itemPrice}, Qty: ${itemQuantity}, Total: ${itemTotal}`);
                return total + itemTotal;
            }, 0);
            const shipping = 60;
            const total = subtotal + shipping;
            
            console.log('💰 Cart calculations:', { subtotal, shipping, total });
            
            orderData = {
                id: 'Soul-' + Date.now(),
                customer: {
                    name: 'Customer',
                    phone: 'N/A',
                    email: 'N/A',
                    governorate: 'Cairo',
                    address: 'N/A',
                    notes: ''
                },
                items: cart,
                subtotal: subtotal,
                shipping: shipping,
                promoDiscount: 0,
                total: total,
                orderDate: new Date().toISOString(),
                status: 'pending'
            };
            console.log('📋 Created basic order data from cart:', orderData);
            console.log('💰 Basic calculations:', { subtotal, shipping, total });
        } else {
            console.log('🛒 Cart is empty or invalid');
        }
    }
    
    if (!orderData) {
        console.log('❌ No order data found, showing no order message');
        showNoOrderMessage();
        return;
    }
    
    console.log('✅ Order data found, proceeding to display...');
    
    // Display customer information
    console.log('👤 Displaying customer information...');
    
    const customerName = document.getElementById('customer-name');
    const customerPhone = document.getElementById('customer-phone');
    const customerEmail = document.getElementById('customer-email');
    const customerGovernorate = document.getElementById('customer-governorate');
    const customerAddress = document.getElementById('customer-address');
    
    // Get customer data with fallbacks
    const customerNameValue = orderData.customer?.name || orderData.name || 'N/A';
    const customerPhoneValue = orderData.customer?.phone || orderData.phone || 'N/A';
    const customerEmailValue = orderData.customer?.email || orderData.email || 'N/A';
    const customerGovernorateValue = orderData.customer?.governorate || orderData.governorate || 'N/A';
    const customerAddressValue = orderData.customer?.address || orderData.address || 'N/A';
    
    console.log('📋 Customer data to display:', {
        name: customerNameValue,
        phone: customerPhoneValue,
        email: customerEmailValue,
        governorate: customerGovernorateValue,
        address: customerAddressValue
    });
    
    console.log('🔍 Customer data source:', {
        fromCustomerObject: !!orderData.customer,
        fromRootObject: !orderData.customer,
        customerObjectKeys: orderData.customer ? Object.keys(orderData.customer) : [],
        rootObjectKeys: Object.keys(orderData)
    });
    
    console.log('🔍 Customer data values:', {
        customerName: customerNameValue,
        customerPhone: customerPhoneValue,
        customerEmail: customerEmailValue,
        customerGovernorate: customerGovernorateValue,
        customerAddress: customerAddressValue
    });
    
    if (customerName) {
        customerName.textContent = customerNameValue;
        console.log('✅ Customer name displayed:', customerName.textContent);
    } else {
        console.log('❌ Customer name element not found');
    }
    
    if (customerPhone) {
        customerPhone.textContent = customerPhoneValue;
        console.log('✅ Customer phone displayed:', customerPhone.textContent);
    } else {
        console.log('❌ Customer phone element not found');
    }
    
    if (customerEmail) {
        customerEmail.textContent = customerEmailValue;
        console.log('✅ Customer email displayed:', customerEmail.textContent);
    } else {
        console.log('❌ Customer email element not found');
    }
    
    if (customerGovernorate) {
        customerGovernorate.textContent = customerGovernorateValue;
        console.log('✅ Customer governorate displayed:', customerGovernorate.textContent);
    } else {
        console.log('❌ Customer governorate element not found');
    }
    
    if (customerAddress) {
        customerAddress.textContent = customerAddressValue;
        console.log('✅ Customer address displayed:', customerAddress.textContent);
    } else {
        console.log('❌ Customer address element not found');
    }
    
    // Show/hide notes if available
    console.log('📝 Handling customer notes...');
    const notesItem = document.getElementById('notes-item');
    const customerNotes = document.getElementById('customer-notes');
    if (notesItem && customerNotes) {
        const notes = orderData.customer?.notes || orderData.notes || '';
        if (notes && notes.trim()) {
            customerNotes.textContent = notes;
            notesItem.style.display = 'flex';
            console.log('✅ Customer notes displayed:', notes);
        } else {
            notesItem.style.display = 'none';
            console.log('ℹ️ No customer notes to display');
        }
    } else {
        console.log('❌ Notes elements not found');
    }
    
    // Display order items
    console.log('🛒 Displaying order items...');
    const items = orderData.items || orderData.cartItems || [];
    console.log('📦 Items to display:', items);
    console.log('🔍 Items data source:', {
        fromItems: !!orderData.items,
        fromCartItems: !!orderData.cartItems,
        itemsLength: items.length
    });
    
    // Log each item for debugging
    if (items && items.length > 0) {
        items.forEach((item, index) => {
            console.log(`📦 Item ${index + 1}:`, {
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                type: typeof item.price,
                qtyType: typeof item.quantity
            });
        });
    } else {
        console.log('⚠️ No items found in order data');
        // Try to get items from cart as fallback
        const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
        if (cartItems && cartItems.length > 0) {
            console.log('🛒 Using cart items as fallback:', cartItems);
            displayOrderItems(cartItems);
        } else {
            console.log('❌ No cart items found either');
            displayOrderItems([]);
        }
        return; // Exit early since we handled items
    }
    
    displayOrderItems(items);
    
    // Display order summary with correct calculations
    console.log('💰 Displaying order summary...');
    console.log('🔍 Order data for summary:', {
        hasItems: !!orderData.items,
        hasCartItems: !!orderData.cartItems,
        hasShipping: !!orderData.shipping,
        hasCustomer: !!orderData.customer,
        customerKeys: orderData.customer ? Object.keys(orderData.customer) : []
    });
    
    // Ensure we have valid data for summary
    if (!orderData.items && !orderData.cartItems) {
        console.log('⚠️ No items found, trying to get from cart...');
        const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
        if (cartItems && cartItems.length > 0) {
            orderData.items = cartItems;
            console.log('✅ Added cart items to order data for summary');
        }
    }
    
    displayOrderSummary(orderData);
    
    // Display order ID and date
    console.log('🆔 Displaying order ID and date...');
    const orderId = document.getElementById('order-id');
    const orderDate = document.getElementById('order-date');
    
            const orderIdValue = orderData.id || 'Soul-000000';
    const orderDateValue = orderData.orderDate || orderData.timestamp || new Date();
    
    console.log('📋 Order metadata to display:', {
        id: orderIdValue,
        date: orderDateValue
    });
    
    console.log('🔍 Order metadata source:', {
        fromId: !!orderData.id,
        fromOrderDate: !!orderData.orderDate,
        fromTimestamp: !!orderData.timestamp
    });
    
    console.log('🔍 Order metadata elements found:', {
        orderId: !!orderId,
        orderDate: !!orderDate
    });
    
    if (orderId) {
        orderId.textContent = orderIdValue;
        console.log('✅ Order ID displayed:', orderId.textContent);
    } else {
        console.log('❌ Order ID element not found');
    }
    
    if (orderDate) {
        orderDate.textContent = new Date(orderDateValue).toLocaleDateString('en-EG');
        console.log('✅ Order date displayed:', orderDate.textContent);
    } else {
        console.log('❌ Order date element not found');
    }
    
    console.log('✅ Order details displayed successfully');
    
    // Show success message
    showSuccessMessage('Order confirmed successfully!');
    
    // Debug: Log all localStorage data
    console.log('🔍 All localStorage data:', {
        keys: Object.keys(localStorage),
        lastOrder: localStorage.getItem('lastOrder'),
        lastOrderData: localStorage.getItem('lastOrderData'),
        cart: localStorage.getItem('cart')
    });
    
    // Also log the order data structure
    console.log('📋 Order data structure:', orderData);
    
    // Log specific data for debugging
    if (orderData) {
        console.log('📊 Order data details:', {
            id: orderData.id,
            customer: orderData.customer,
            items: orderData.items,
            subtotal: orderData.subtotal,
            shipping: orderData.shipping,
            total: orderData.total
        });
        
        // Log customer details
        if (orderData.customer) {
            console.log('👤 Customer details:', orderData.customer);
        }
        
        // Log items details
        if (orderData.items && orderData.items.length > 0) {
            console.log('🛒 Items details:', orderData.items);
        }
        
        // Log data types for debugging
        console.log('🔍 Data types:', {
            id: typeof orderData.id,
            customer: typeof orderData.customer,
            items: Array.isArray(orderData.items),
            subtotal: typeof orderData.subtotal,
            shipping: typeof orderData.shipping,
            total: typeof orderData.total
        });
    }
    
    // NOW clear the cart and promo data after displaying everything
    console.log('🧹 Now clearing cart and promo data after display...');
    setTimeout(() => {
        localStorage.removeItem('cart');
        localStorage.removeItem('appliedPromoCode');
        localStorage.removeItem('promoDiscount');
        localStorage.removeItem('promoCodeData');
        localStorage.removeItem('cartTotal');
        localStorage.removeItem('cartCount');
        console.log('✅ Cart and promo data cleared after display');
    }, 2000); // Wait 2 seconds to ensure everything is displayed
}

// Display order items
function displayOrderItems(items) {
    console.log('🛒 Displaying order items:', items);
    
    const orderItemsContainer = document.getElementById('order-items-list');
    
    if (!orderItemsContainer) {
        console.error('❌ Order items container not found');
        return;
    }
    
    if (!items || items.length === 0) {
        console.log('ℹ️ No items to display');
        orderItemsContainer.innerHTML = '<p class="no-items">No items found</p>';
        return;
    }
    
    orderItemsContainer.innerHTML = '';
    
    items.forEach((item, index) => {
        console.log(`📦 Creating item ${index + 1}:`, item);
        const orderItem = createOrderItemElement(item);
        orderItemsContainer.appendChild(orderItem);
    });
    
    console.log(`✅ Displayed ${items.length} order items`);
}

// Create order item element
function createOrderItemElement(item) {
    console.log('🔨 Creating order item element for:', item);
    
    const orderItem = document.createElement('div');
    orderItem.className = 'order-item';
    
    // Ensure item has required properties
    const itemName = item.name || 'Unknown Item';
    const itemPrice = parseFloat(item.price) || 0;
    const itemQuantity = parseInt(item.quantity) || 1;
    const itemTotal = itemPrice * itemQuantity;
    
    orderItem.innerHTML = `
        <div class="order-item-image">
            <img src="https://via.placeholder.com/60x60/DFBC94/B53324?text=${itemName.split(' ')[0]}" alt="${itemName}">
        </div>
        <div class="order-item-details">
            <h4>${itemName}</h4>
            <p class="order-item-price">EGP ${itemPrice.toFixed(0)}</p>
        </div>
        <div class="order-item-quantity">
            Qty: ${itemQuantity}
        </div>
        <div class="order-item-total">
            EGP ${itemTotal.toFixed(0)}
        </div>
    `;
    
    console.log('✅ Order item element created successfully');
    return orderItem;
}

    // Display order summary with correct calculations
    function displayOrderSummary(orderData) {
        console.log('💰 Calculating order summary for:', orderData);
        
        // If no items in order data, try to get from cart
        let items = orderData.items || orderData.cartItems || [];
        if (!items || items.length === 0) {
            console.log('⚠️ No items in order data, trying cart...');
            const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
            if (cartItems && cartItems.length > 0) {
                items = cartItems;
                console.log('✅ Using cart items for summary calculation');
            }
        }
        
        console.log('📦 Items for summary calculation:', items);
        
        const subtotal = items.reduce((total, item) => {
            const itemPrice = parseFloat(item.price || 0);
            const itemQuantity = parseInt(item.quantity || 1);
            const itemTotal = itemPrice * itemQuantity;
            console.log(`📊 Item: ${item.name}, Price: ${itemPrice}, Qty: ${itemQuantity}, Total: ${itemTotal}`);
            return total + itemTotal;
        }, 0);
        
        console.log('💰 Calculated subtotal:', subtotal);
        
        // Get shipping from order data or calculate based on governorate
        let shipping = orderData.shipping || 0;
        const governorate = orderData.customer?.governorate || orderData.governorate;
        
        console.log('🚚 Shipping calculation:', {
            orderShipping: orderData.shipping,
            governorate: governorate,
            calculatedShipping: shipping
        });
        
        if (!orderData.shipping && governorate) {
            shipping = calculateShippingForGovernorate(governorate);
            console.log('🚚 Shipping calculated for governorate:', governorate, ':', shipping);
        }
        
        // Ensure shipping is a number
        shipping = parseFloat(shipping) || 60; // Default to 60 EGP
        console.log('🚚 Final shipping cost:', shipping);
        
        // Get promo code data (check both possible field names)
        const promoCode = orderData.appliedPromoCode || orderData.promoCode;
        const promoDiscount = parseFloat(orderData.promoDiscount) || 0;
        
        console.log('🎫 Promo code details:', {
            code: promoCode,
            discount: promoDiscount
        });
        
        // Calculate total
        const total = subtotal + shipping - promoDiscount;
        
        // Ensure all values are numbers
        const finalSubtotal = parseFloat(subtotal) || 0;
        const finalShipping = parseFloat(shipping) || 60;
        const finalPromoDiscount = parseFloat(promoDiscount) || 0;
        const finalTotal = finalSubtotal + finalShipping - finalPromoDiscount;
        
        console.log('📊 Order summary calculations:', {
            subtotal: finalSubtotal,
            shipping: finalShipping,
            promoDiscount: finalPromoDiscount,
            total: finalTotal
        });
    
    console.log('🔢 Final values for display:', {
        subtotal: finalSubtotal.toFixed(0),
        shipping: finalShipping.toFixed(0),
        total: finalTotal.toFixed(0)
    });
    
    console.log('🔍 Summary data source:', {
        fromOrderData: {
            subtotal: !!orderData.subtotal,
            shipping: !!orderData.shipping,
            total: !!orderData.total
        },
        calculated: {
            subtotal: finalSubtotal,
            shipping: finalShipping,
            total: finalTotal
        }
    });
    
    // Update display with error checking
    console.log('📊 Updating summary display...');
    
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryShipping = document.getElementById('summary-shipping');
    const summaryGovernorate = document.getElementById('summary-governorate');
    const summaryTotal = document.getElementById('summary-total');
    
    console.log('🔍 Summary elements found:', {
        subtotal: !!summarySubtotal,
        shipping: !!summaryShipping,
        governorate: !!summaryGovernorate,
        total: !!summaryTotal
    });
    
    if (summarySubtotal) {
        summarySubtotal.textContent = `EGP ${finalSubtotal.toFixed(0)}`;
        console.log('✅ Subtotal displayed:', summarySubtotal.textContent);
    } else {
        console.log('❌ Subtotal element not found');
    }
    
    if (summaryShipping) {
        summaryShipping.textContent = `EGP ${finalShipping.toFixed(0)}`;
        console.log('✅ Shipping displayed:', summaryShipping.textContent);
    } else {
        console.log('❌ Shipping element not found');
    }
    
    if (summaryGovernorate) {
        summaryGovernorate.textContent = governorate || 'Unknown';
        console.log('✅ Governorate displayed:', summaryGovernorate.textContent);
    } else {
        console.log('❌ Governorate element not found');
    }
    
    if (summaryTotal) {
        summaryTotal.textContent = `EGP ${finalTotal.toFixed(0)}`;
        console.log('✅ Total displayed:', summaryTotal.textContent);
    } else {
        console.log('❌ Total element not found');
    }
    
    // Show/hide discount if applied
    console.log('🎫 Handling discount display...');
    const discountContainer = document.getElementById('summary-discount');
    const promoDescriptionContainer = document.getElementById('summary-promo-description');
    
    console.log('🔍 Discount elements found:', {
        discount: !!discountContainer,
        promoDescription: !!promoDescriptionContainer
    });
    
    if (finalPromoDiscount > 0 && promoCode) {
        console.log('💰 Discount available, showing discount container');
        if (discountContainer) {
            discountContainer.style.display = 'flex';
            const discountValue = discountContainer.querySelector('.value');
            if (discountValue) {
                discountValue.textContent = `-EGP ${finalPromoDiscount.toFixed(0)} (${promoCode})`;
                console.log('✅ Discount value displayed:', discountValue.textContent);
            } else {
                console.log('❌ Discount value element not found');
            }
        } else {
            console.log('❌ Discount container not found');
        }
        
        // Show promo code description if available
        if (orderData.promoCodeData && orderData.promoCodeData.description && promoDescriptionContainer) {
            promoDescriptionContainer.style.display = 'flex';
            const promoDescriptionValue = promoDescriptionContainer.querySelector('.value');
            if (promoDescriptionValue) {
                promoDescriptionValue.textContent = orderData.promoCodeData.description;
                console.log('✅ Promo description displayed:', promoDescriptionValue.textContent);
            } else {
                console.log('❌ Promo description value element not found');
            }
        } else if (promoDescriptionContainer) {
            promoDescriptionContainer.style.display = 'none';
            console.log('ℹ️ Promo description container hidden');
        }
    } else {
        console.log('ℹ️ No discount to display');
        if (discountContainer) {
            discountContainer.style.display = 'none';
            console.log('✅ Discount container hidden');
        }
        if (promoDescriptionContainer) {
            promoDescriptionContainer.style.display = 'none';
            console.log('✅ Promo description container hidden');
        }
    }
    
    console.log('✅ Order summary displayed successfully');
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

// Show no order message
function showNoOrderMessage() {
    console.log('📋 Showing no order message');
    
    const mainContent = document.querySelector('.order-details');
    if (mainContent) {
        mainContent.innerHTML = `
            <div class="container">
                <div class="no-order-message">
                    <div class="no-order-icon">📋</div>
                    <h2>No Order Found</h2>
                    <p>It seems there's no order to display. Please check your order status or contact support.</p>
                    <div class="debug-info" style="background: #f8f9fa; padding: 1rem; margin: 1rem 0; border-radius: 8px; font-family: monospace; font-size: 0.9rem;">
                        <strong>Debug Info:</strong><br>
                        localStorage keys: ${Object.keys(localStorage).join(', ')}<br>
                        lastOrder: ${localStorage.getItem('lastOrder') ? 'Found' : 'Not found'}<br>
                        lastOrderData: ${localStorage.getItem('lastOrderData') ? 'Found' : 'Not found'}
                    </div>
                    <a href="index.html" class="btn btn-primary">Return to Home</a>
                </div>
            </div>
        `;
    }
}

// Initialize print functionality
function initializePrintFunctionality() {
    const printBtn = document.getElementById('print-receipt');
    const saveImageBtn = document.getElementById('save-as-image');
    
    if (printBtn) {
        printBtn.addEventListener('click', printReceipt);
        console.log('✅ Print button event listener added');
    } else {
        console.log('❌ Print button not found');
    }
    
    if (saveImageBtn) {
        saveImageBtn.addEventListener('click', saveReceiptAsImage);
        console.log('✅ Save as Image button event listener added');
    } else {
        console.log('❌ Save as Image button not found');
    }
}

// Print receipt
function printReceipt() {
    console.log('🖨️ Printing receipt...');
    
    const printContent = generatePrintContent();
    const printWindow = window.open('', '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');
    
    if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Wait for content to load before printing
        printWindow.onload = function() {
            // Add a small delay to ensure all styles are loaded
            setTimeout(() => {
            printWindow.print();
                // Don't close automatically - let user close manually
                console.log('✅ Print dialog opened successfully');
            }, 500);
        };
        
        // Fallback if onload doesn't fire
        setTimeout(() => {
            if (printWindow.document.readyState === 'complete') {
                printWindow.print();
                console.log('✅ Print dialog opened successfully (fallback)');
            }
        }, 1000);
        
        console.log('✅ Print window opened successfully');
    } else {
        console.error('❌ Failed to open print window');
        alert('Please allow popups to print your receipt');
    }
}

// Save receipt as image
async function saveReceiptAsImage() {
    console.log('📸 Saving receipt as image...');
    
    try {
        // Show loading state
        const saveImageBtn = document.getElementById('save-as-image');
        if (saveImageBtn) {
            saveImageBtn.innerHTML = '<span class="btn-loading">Generating Image...</span>';
            saveImageBtn.disabled = true;
        }
        
        // Create receipt content
        const printContent = generatePrintContent();
        const printWindow = window.open('', '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');
        
        if (!printWindow) {
            throw new Error('Failed to open window - please allow popups');
        }
        
        // Write content to window
        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Wait for content to load with better error handling
        await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('Content loading timeout'));
            }, 5000);
            
            printWindow.onload = () => {
                clearTimeout(timeout);
                resolve();
            };
            
            // Fallback for onload not firing
            if (printWindow.document.readyState === 'complete') {
                clearTimeout(timeout);
                resolve();
            }
        });
        
        // Wait a bit more for styles to render
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Check if html2canvas is available
        if (typeof html2canvas === 'undefined') {
            console.log('📚 Loading html2canvas library...');
            await loadHtml2Canvas();
        }
        
        // Convert to canvas with better error handling
        console.log('🎨 Converting to canvas...');
        const canvas = await html2canvas(printWindow.document.body, {
            scale: 2, // Higher quality
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            width: 800,
            height: Math.max(printWindow.document.body.scrollHeight, 600),
            scrollX: 0,
            scrollY: 0,
            logging: true, // Enable logging for debugging
            onclone: function(clonedDoc) {
                console.log('📄 Document cloned successfully');
            }
        });
        
        console.log('✅ Canvas created successfully');
        
        // Convert canvas to blob with better quality
        const blob = await new Promise((resolve, reject) => {
            try {
                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Failed to create blob from canvas'));
                    }
                }, 'image/png', 1.0); // Maximum quality
            } catch (error) {
                reject(error);
            }
        });
        
        console.log('✅ Blob created successfully, size:', blob.size);
        
        // Create download link and trigger download automatically
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Soul_Receipt_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`;
        link.style.display = 'none';
        
        // Add to body and click automatically
        document.body.appendChild(link);
        link.click();
        
        // Cleanup after a short delay to ensure download starts
        setTimeout(() => {
            try {
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                printWindow.close();
            } catch (error) {
                console.log('⚠️ Cleanup error (non-critical):', error);
            }
        }, 2000);
        
        console.log('✅ Receipt saved as image successfully');
        
        // Show success message
        showSuccessMessage('Receipt saved as image! 📸');
        
    } catch (error) {
        console.error('❌ Error saving receipt as image:', error);
        
        // More specific error messages
        let errorMessage = 'Failed to save receipt as image. ';
        if (error.message.includes('popup')) {
            errorMessage += 'Please allow popups for this site.';
        } else if (error.message.includes('timeout')) {
            errorMessage += 'Content took too long to load. Please try again.';
        } else if (error.message.includes('blob')) {
            errorMessage += 'Image generation failed. Please try again.';
        } else {
            errorMessage += 'Please try again.';
        }
        
        alert(errorMessage);
    } finally {
        // Reset button state
        const saveImageBtn = document.getElementById('save-as-image');
        if (saveImageBtn) {
            saveImageBtn.innerHTML = '<span class="btn-text">📸 Save as Image</span>';
            saveImageBtn.disabled = false;
        }
    }
}

// Load html2canvas library dynamically
async function loadHtml2Canvas() {
    return new Promise((resolve, reject) => {
        // Check if already loaded
        if (typeof html2canvas !== 'undefined') {
            resolve();
            return;
        }
        
        console.log('📚 Loading html2canvas library...');
        
        // Create script element
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
        script.integrity = 'sha512-DTmGxBH6M2XTmKmCyaF6kYyTqgCFZwmQ4QotYg6a8fD2a6bqU7KqYwJ1Cg0hYQxLT0+MQyG1skUvTGVr3UqLQ==';
        script.crossOrigin = 'anonymous';
        
        script.onload = () => {
            console.log('✅ html2canvas loaded successfully');
            resolve();
        };
        
        script.onerror = () => {
            console.error('❌ Failed to load html2canvas');
            reject(new Error('Failed to load html2canvas'));
        };
        
        // Add to head
        document.head.appendChild(script);
    });
}

// Generate print content
function generatePrintContent() {
    console.log('📄 Generating print content...');
    
    const orderData = JSON.parse(localStorage.getItem('lastOrder')) || 
                     JSON.parse(localStorage.getItem('lastOrderData'));
    
    if (!orderData) {
        console.log('❌ No order data found for print');
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Soul Art Hub - No Order Data</title>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                    body { 
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                        margin: 0; 
                        padding: 40px; 
                        background: #f8f9fa;
                        color: #333;
                    }
                    .error-container {
                        text-align: center;
                        padding: 60px 20px;
                        background: white;
                        border-radius: 20px;
                        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                        max-width: 600px;
                        margin: 0 auto;
                    }
                    .error-icon { font-size: 4rem; margin-bottom: 20px; }
                    .error-title { color: #B53324; font-size: 2rem; margin-bottom: 20px; }
                    .error-message { font-size: 1.1rem; color: #666; }
                </style>
            </head>
            <body>
                <div class="error-container">
                    <div class="error-icon">⚠️</div>
                    <h1 class="error-title">No Order Data Found</h1>
                    <p class="error-message">Unable to generate receipt. Please return to the order confirmation page.</p>
                </div>
            </body>
            </html>
        `;
    }
    
    const items = orderData.items || orderData.cartItems || [];
    const subtotal = items.reduce((total, item) => total + (parseFloat(item.price) * parseInt(item.quantity)), 0);
    const shipping = orderData.shipping || 60;
    const promoDiscount = parseFloat(orderData.promoDiscount) || 0;
    const total = subtotal + shipping - promoDiscount;
    
    console.log('📊 Print calculations:', { subtotal, shipping, promoDiscount, total });
    
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Soul Art Hub - Order Receipt</title>
            <style>
                /* Reset and Base Styles */
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    background: #f8f9fa;
                    padding: 20px;
                }
                
                /* Container */
                .receipt-container {
                    max-width: 800px;
                    margin: 0 auto;
                    background: white;
                    border-radius: 20px;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.1);
                    overflow: hidden;
                }
                
                /* Header */
                .receipt-header {
                    background: linear-gradient(135deg, #B53324, #E5A657);
                    color: white;
                    padding: 40px 30px;
                    text-align: center;
                    position: relative;
                }
                
                .receipt-header::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="rgba(255,255,255,0.1)"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
                    opacity: 0.3;
                }
                
                .logo {
                    font-size: 3rem;
                    font-weight: 900;
                    margin-bottom: 10px;
                    position: relative;
                    z-index: 1;
                }
                
                .receipt-title {
                    font-size: 2.5rem;
                    font-weight: 700;
                    margin-bottom: 10px;
                    position: relative;
                    z-index: 1;
                }
                
                .receipt-subtitle {
                    font-size: 1.1rem;
                    opacity: 0.9;
                    position: relative;
                    z-index: 1;
                }
                
                /* Content */
                .receipt-content {
                    padding: 40px 30px;
                }
                
                /* Section Styles */
                .section {
                    margin-bottom: 40px;
                    padding: 25px;
                    background: #f8f9fa;
                    border-radius: 15px;
                    border-left: 5px solid #B53324;
                }
                
                .section h2 {
                    color: #B53324;
                    font-size: 1.5rem;
                    font-weight: 700;
                    margin-bottom: 20px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                
                .section h2::before {
                    content: '📋';
                    font-size: 1.2rem;
                }
                
                /* Grid Layouts */
                .info-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 15px;
                }
                
                .info-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 15px;
                    background: white;
                    border-radius: 10px;
                    border: 1px solid #e9ecef;
                }
                
                .info-label {
                    font-weight: 600;
                    color: #6c757d;
                    font-size: 0.9rem;
                }
                
                .info-value {
                    font-weight: 700;
                    color: #333;
                    font-size: 1rem;
                }
                
                /* Table Styles */
                .items-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                    background: white;
                    border-radius: 15px;
                    overflow: hidden;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.08);
                }
                
                .items-table th {
                    background: linear-gradient(135deg, #B53324, #E5A657);
                    color: white;
                    padding: 15px;
                    text-align: left;
                    font-weight: 700;
                    font-size: 0.95rem;
                }
                
                .items-table td {
                    padding: 15px;
                    border-bottom: 1px solid #e9ecef;
                    font-size: 0.95rem;
                }
                
                .items-table tr:nth-child(even) {
                    background: #f8f9fa;
                }
                
                .items-table tr:hover {
                    background: #e9ecef;
                }
                
                /* Summary Section */
                .summary-section {
                    background: linear-gradient(135deg, #f8f9fa, #e9ecef);
                    border-left-color: #28a745;
                }
                
                .summary-section h2::before {
                    content: '💰';
                }
                
                .summary-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 15px;
                }
                
                .summary-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 15px 20px;
                    background: white;
                    border-radius: 10px;
                    border: 1px solid #e9ecef;
                }
                
                .summary-item.total {
                    background: linear-gradient(135deg, #B53324, #E5A657);
                    color: white;
                    font-size: 1.2rem;
                    font-weight: 900;
                    border: none;
                    transform: scale(1.05);
                }
                
                .summary-item.total .summary-label,
                .summary-item.total .summary-value {
                    color: white;
                }
                
                /* Footer */
                .receipt-footer {
                    background: linear-gradient(135deg, #343a40, #495057);
                    color: white;
                    padding: 30px;
                    text-align: center;
                    margin-top: 40px;
                }
                
                .footer-content {
                    max-width: 600px;
                    margin: 0 auto;
                }
                
                .footer-title {
                    font-size: 1.3rem;
                    font-weight: 700;
                    margin-bottom: 15px;
                    color: #E5A657;
                }
                
                .footer-info {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 15px;
                    margin: 20px 0;
                }
                
                .footer-item {
                    padding: 10px;
                    background: rgba(255,255,255,0.1);
                    border-radius: 8px;
                    font-size: 0.9rem;
                }
                
                .footer-item strong {
                    color: #E5A657;
                }
                
                /* Responsive Design */
                @media (max-width: 768px) {
                    body {
                        padding: 10px;
                    }
                    
                    .receipt-container {
                        border-radius: 15px;
                    }
                    
                    .receipt-header {
                        padding: 30px 20px;
                    }
                    
                    .logo {
                        font-size: 2.5rem;
                    }
                    
                    .receipt-title {
                        font-size: 2rem;
                    }
                    
                    .receipt-content {
                        padding: 30px 20px;
                    }
                    
                    .section {
                        padding: 20px;
                        margin-bottom: 30px;
                    }
                    
                    .info-grid,
                    .summary-grid {
                        grid-template-columns: 1fr;
                    }
                    
                    .items-table {
                        font-size: 0.85rem;
                    }
                    
                    .items-table th,
                    .items-table td {
                        padding: 10px 8px;
                    }
                }
                
                @media (max-width: 480px) {
                    .receipt-header {
                        padding: 25px 15px;
                    }
                    
                    .logo {
                        font-size: 2rem;
                    }
                    
                    .receipt-title {
                        font-size: 1.8rem;
                    }
                    
                    .receipt-content {
                        padding: 25px 15px;
                    }
                    
                    .section {
                        padding: 15px;
                    }
                    
                    .info-item,
                    .summary-item {
                        padding: 10px 12px;
                    }
                }
                
                /* Print Styles */
                @media print {
                    body {
                        background: white;
                        padding: 0;
                    }
                    
                    .receipt-container {
                        box-shadow: none;
                        border-radius: 0;
                    }
                    
                    .receipt-header {
                        background: #B53324 !important;
                        -webkit-print-color-adjust: exact;
                        color-adjust: exact;
                    }
                    
                    .section {
                        background: #f8f9fa !important;
                        -webkit-print-color-adjust: exact;
                        color-adjust: exact;
                    }
                    
                    .items-table th {
                        background: #B53324 !important;
                        -webkit-print-color-adjust: exact;
                        color-adjust: exact;
                    }
                    
                    .summary-item.total {
                        background: #B53324 !important;
                        -webkit-print-color-adjust: exact;
                        color-adjust: exact;
                    }
                    
                    .receipt-footer {
                        background: #343a40 !important;
                        -webkit-print-color-adjust: exact;
                        color-adjust: exact;
                    }
                }
            </style>
        </head>
        <body>
            <div class="receipt-container">
                <!-- Header -->
                <div class="receipt-header">
                    <div class="logo">
                        <img src="assets/temp/soul-light.png" alt="Soul Art Hub" class="logo-image" style="height: 40px; width: auto;">
                    </div>
                    <h1 class="receipt-title">Order Receipt</h1>
                    <p class="receipt-subtitle">Fine Arts Supplies</p>
            </div>
            
                <!-- Content -->
                <div class="receipt-content">
                    <!-- Order Information -->
                    <div class="section">
                <h2>Order Information</h2>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="info-label">Order ID:</span>
                                <span class="info-value">${orderData.id || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Order Date:</span>
                                <span class="info-value">${new Date(orderData.orderDate || orderData.timestamp || new Date()).toLocaleDateString('en-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Status:</span>
                                <span class="info-value">${orderData.status || 'Pending Confirmation'}</span>
                            </div>
                        </div>
            </div>
            
                    <!-- Customer Information -->
                    <div class="section">
                <h2>Customer Information</h2>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="info-label">Name:</span>
                                <span class="info-value">${orderData.customer?.name || orderData.name || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Phone:</span>
                                <span class="info-value">${orderData.customer?.phone || orderData.phone || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Email:</span>
                                <span class="info-value">${orderData.customer?.email || orderData.email || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Governorate:</span>
                                <span class="info-value">${orderData.customer?.governorate || orderData.governorate || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Address:</span>
                                <span class="info-value">${orderData.customer?.address || orderData.address || 'N/A'}</span>
                            </div>
                            ${(orderData.customer?.notes || orderData.notes) ? `
                            <div class="info-item">
                                <span class="info-label">Notes:</span>
                                <span class="info-value">${orderData.customer?.notes || orderData.notes}</span>
                            </div>
                            ` : ''}
                        </div>
            </div>
            
                    <!-- Order Items -->
                    <div class="section">
                        <h2>Order Items</h2>
            <table class="items-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${items.map(item => `
                        <tr>
                                        <td><strong>${item.name || 'Unknown Item'}</strong></td>
                            <td>EGP ${parseFloat(item.price || 0).toFixed(0)}</td>
                            <td>${parseInt(item.quantity || 1)}</td>
                                        <td><strong>EGP ${(parseFloat(item.price || 0) * parseInt(item.quantity || 1)).toFixed(0)}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
                    </div>
                    
                    <!-- Order Summary -->
                    <div class="section summary-section">
                        <h2>Order Summary</h2>
                        <div class="summary-grid">
                            <div class="summary-item">
                                <span class="summary-label">Subtotal:</span>
                                <span class="summary-value">EGP ${subtotal.toFixed(0)}</span>
                            </div>
                            <div class="summary-item">
                                <span class="summary-label">Shipping:</span>
                                <span class="summary-value">EGP ${shipping.toFixed(0)}</span>
                            </div>
                            ${promoDiscount > 0 ? `
                            <div class="summary-item">
                                <span class="summary-label">Discount:</span>
                                <span class="summary-value">-EGP ${promoDiscount.toFixed(0)}</span>
                            </div>
                            ` : ''}
                            <div class="summary-item total">
                                <span class="summary-label">Total:</span>
                                <span class="summary-value">EGP ${total.toFixed(0)}</span>
                            </div>
                        </div>
                    </div>
            </div>
            
                <!-- Footer -->
                <div class="receipt-footer">
                    <div class="footer-content">
                        <h3 class="footer-title">Thank you for your order! 🎉</h3>
                        <p>We're excited to fulfill your creative needs!</p>
                        <div class="footer-info">
                            <div class="footer-item">
                                <strong>Contact:</strong> +20 128 354 8248
                            </div>
                            <div class="footer-item">
                                <strong>Email:</strong> info@soularthub.com
                            </div>
                            <div class="footer-item">
                                <strong>Order ID:</strong> ${orderData.id || 'N/A'}
                            </div>
                            <div class="footer-item">
                                <strong>Date:</strong> ${new Date(orderData.orderDate || orderData.timestamp || new Date()).toLocaleDateString('en-EG')}
                            </div>
                        </div>
                        <p style="margin-top: 20px; opacity: 0.8; font-size: 0.9rem;">
                            Soul Art Hub - Fine Arts Supplies<br>
                            Where creativity meets quality
                        </p>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `;
}

// Show success message
function showSuccessMessage(message) {
    console.log('💬 Showing success message:', message);
    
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
    console.log('🎨 Initializing theme...');
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeToggle();
    console.log('✅ Theme initialized:', currentTheme);
}

function toggleTheme() {
    console.log('🔄 Toggling theme...');
    let currentTheme = localStorage.getItem('theme') || 'light';
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    updateThemeToggle();
    console.log('✅ Theme toggled to:', currentTheme);
}

function updateThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const currentTheme = localStorage.getItem('theme') || 'light';
        themeToggle.setAttribute('data-theme', currentTheme);
        console.log('✅ Theme toggle updated:', currentTheme);
    } else {
        console.log('❌ Theme toggle not found');
    }
}
