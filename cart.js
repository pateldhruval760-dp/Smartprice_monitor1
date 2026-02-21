// Cart Page JavaScript

document.addEventListener('DOMContentLoaded', function () {
    initializeCart();
    setupCartEventListeners();
    loadCartItems();
    updateCartSummary();
});

function initializeCart() {
    updateCartCount();

    // Check if user is logged in for checkout
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
}

function setupCartEventListeners() {
    // Clear cart button
    document.getElementById('clearCartBtn').addEventListener('click', clearCart);

    // Checkout button
    document.getElementById('checkoutBtn').addEventListener('click', openCheckoutModal);

    // Checkout modal
    const modal = document.getElementById('checkoutModal');
    const closeBtn = modal.querySelector('.close');

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Checkout form
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
}

function loadCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const cartSummary = document.getElementById('cartSummary');

    if (cart.length === 0) {
        emptyCart.style.display = 'block';
        cartItemsContainer.style.display = 'none';
        cartSummary.style.display = 'none';
        return;
    }

    emptyCart.style.display = 'none';
    cartItemsContainer.style.display = 'flex';
    cartSummary.style.display = 'block';

    cartItemsContainer.innerHTML = '';

    cart.forEach((cartItem, index) => {
        const product = products.find(p => p.id === cartItem.productId);
        if (!product) return;

        const platformData = product.platforms[cartItem.platform];
        const platformInfo = platforms.find(p => p.id === cartItem.platform);

        const itemElement = createCartItemElement(product, cartItem, platformData, platformInfo, index);
        cartItemsContainer.appendChild(itemElement);
    });
}

function createCartItemElement(product, cartItem, platformData, platformInfo, index) {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item fade-in';

    const originalPrice = Math.round(platformData.price / (1 - platformData.discount / 100));
    const savings = (originalPrice - platformData.price) * cartItem.quantity;
    const totalPrice = platformData.price * cartItem.quantity;

    // Check if this is the fastest delivery option
    const fastestPlatform = getFastestDelivery(product);
    const isFastest = cartItem.platform === fastestPlatform;

    // Check if this is the cheapest option
    const cheapestPlatform = getCheapestPrice(product);
    const isCheapest = cartItem.platform === cheapestPlatform;

    let badges = '';
    if (isFastest) {
        badges += '<span class="badge badge-delivery">⚡ Fastest Delivery</span>';
    }
    if (isCheapest) {
        badges += '<span class="badge badge-savings">💰 Best Price</span>';
    }

    itemDiv.innerHTML = `
        <div class="item-header">
            <div class="item-info">
                <div class="item-icon">${getProductImageHTML(product.image)}</div>
                <div class="item-details">
                    <h3>${product.name}</h3>
                    <div class="item-description">${product.description}</div>
                    <div class="item-platform">
                        <span class="platform-logo">${platformInfo.logo}</span>
                        <span>${platformInfo.name}</span>
                        <span>• ⭐ ${platformData.rating}</span>
                        <span>• 🚚 ${platformData.delivery}</span>
                    </div>
                    <div class="item-badges">${badges}</div>
                </div>
            </div>
            <button class="remove-item" onclick="removeFromCart(${index})">
                <i class="fas fa-times"></i>
            </button>
        </div>
        
        <div class="item-pricing">
            <div class="price-info">
                <div class="current-price">₹${totalPrice.toLocaleString()}</div>
                ${platformData.discount > 0 ? `
                    <div class="original-price">₹${(originalPrice * cartItem.quantity).toLocaleString()}</div>
                    <div class="savings">You save ₹${savings.toLocaleString()}</div>
                ` : ''}
            </div>
            
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateQuantity(${index}, ${cartItem.quantity - 1})" 
                        ${cartItem.quantity <= 1 ? 'disabled' : ''}>
                    <i class="fas fa-minus"></i>
                </button>
                <span class="quantity">${cartItem.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${index}, ${cartItem.quantity + 1})">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        </div>
    `;

    return itemDiv;
}

function updateQuantity(index, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(index);
        return;
    }

    cart[index].quantity = newQuantity;
    localStorage.setItem('cart', JSON.stringify(cart));

    loadCartItems();
    updateCartSummary();
    updateCartCount();

    showNotification('Quantity updated!', 'success');
}

function removeFromCart(index) {
    const product = products.find(p => p.id === cart[index].productId);
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));

    loadCartItems();
    updateCartSummary();
    updateCartCount();

    showNotification(`${product.name} removed from cart`, 'success');
}

function clearCart() {
    if (cart.length === 0) return;

    if (confirm('Are you sure you want to clear your cart?')) {
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));

        loadCartItems();
        updateCartSummary();
        updateCartCount();

        showNotification('Cart cleared!', 'success');
    }
}

function updateCartSummary() {
    if (cart.length === 0) return;

    let subtotal = 0;
    let totalSavings = 0;
    let totalItems = 0;
    let fastestDeliveryDays = Infinity;

    cart.forEach(cartItem => {
        const product = products.find(p => p.id === cartItem.productId);
        if (!product) return;

        const platformData = product.platforms[cartItem.platform];
        const itemTotal = platformData.price * cartItem.quantity;
        const originalPrice = Math.round(platformData.price / (1 - platformData.discount / 100));
        const itemSavings = (originalPrice - platformData.price) * cartItem.quantity;

        subtotal += itemTotal;
        totalSavings += itemSavings;
        totalItems += cartItem.quantity;

        const deliveryDays = parseInt(platformData.delivery);
        if (deliveryDays < fastestDeliveryDays) {
            fastestDeliveryDays = deliveryDays;
        }
    });

    // Calculate delivery charges (free for orders above ₹500)
    const deliveryCharges = subtotal >= 500 ? 0 : 50;
    const totalAmount = subtotal + deliveryCharges;

    // Update summary elements
    document.getElementById('totalItems').textContent = totalItems;
    document.getElementById('subtotal').textContent = `₹${subtotal.toLocaleString()}`;
    document.getElementById('deliveryCharges').textContent = deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges}`;
    document.getElementById('totalSavings').textContent = `₹${totalSavings.toLocaleString()}`;
    document.getElementById('totalAmount').textContent = `₹${totalAmount.toLocaleString()}`;
    document.getElementById('fastestDelivery').textContent = `${fastestDeliveryDays} day${fastestDeliveryDays > 1 ? 's' : ''}`;
}

function openCheckoutModal() {
    if (!currentUser) {
        showNotification('Please login to proceed with checkout', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return;
    }

    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }

    const modal = document.getElementById('checkoutModal');
    const checkoutSummary = document.getElementById('checkoutSummary');

    // Generate checkout summary
    let summaryHTML = '<h3>Order Summary</h3>';

    cart.forEach(cartItem => {
        const product = products.find(p => p.id === cartItem.productId);
        const platformData = product.platforms[cartItem.platform];
        const platformInfo = platforms.find(p => p.id === cartItem.platform);
        const itemTotal = platformData.price * cartItem.quantity;

        summaryHTML += `
            <div class="checkout-item">
                <div class="checkout-item-info">
                    <div class="checkout-item-icon">${getProductImageHTML(product.image)}</div>
                    <div class="checkout-item-details">
                        <h4>${product.name} (${cartItem.quantity}x)</h4>
                        <div class="checkout-item-platform">${platformInfo.logo} ${platformInfo.name}</div>
                    </div>
                </div>
                <div class="checkout-item-price">₹${itemTotal.toLocaleString()}</div>
            </div>
        `;
    });

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.productId);
        return sum + (product.platforms[item.platform].price * item.quantity);
    }, 0);

    const deliveryCharges = subtotal >= 500 ? 0 : 50;
    const totalAmount = subtotal + deliveryCharges;

    summaryHTML += `
        <div class="checkout-item">
            <div class="checkout-item-info">
                <strong>Subtotal</strong>
            </div>
            <div class="checkout-item-price">₹${subtotal.toLocaleString()}</div>
        </div>
        <div class="checkout-item">
            <div class="checkout-item-info">
                <strong>Delivery</strong>
            </div>
            <div class="checkout-item-price">${deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges}`}</div>
        </div>
        <div class="checkout-item" style="border-top: 2px solid #e5e7eb; padding-top: 1rem; margin-top: 1rem;">
            <div class="checkout-item-info">
                <strong style="font-size: 1.1rem;">Total</strong>
            </div>
            <div class="checkout-item-price" style="font-size: 1.2rem; font-weight: 700; color: #059669;">
                ₹${totalAmount.toLocaleString()}
            </div>
        </div>
    `;

    checkoutSummary.innerHTML = summaryHTML;
    modal.style.display = 'block';
}

function handleCheckout(e) {
    e.preventDefault();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simulate payment processing
    setTimeout(() => {
        // Generate order
        const orderId = 'ORD' + Date.now().toString().slice(-6);
        const orderDate = new Date().toLocaleDateString();

        const order = {
            id: orderId,
            userId: currentUser.id,
            items: [...cart],
            totalAmount: cart.reduce((sum, item) => {
                const product = products.find(p => p.id === item.productId);
                return sum + (product.platforms[item.platform].price * item.quantity);
            }, 0),
            date: orderDate,
            status: 'Confirmed'
        };

        // Add to user's orders (in real app, this would be saved to backend)
        if (!currentUser.orders) {
            currentUser.orders = [];
        }
        currentUser.orders.push(order);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        // Clear cart
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));

        // Show success message
        showPurchaseSuccess(order);

        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }, 1500);
}

function showPurchaseSuccess(order) {
    const modal = document.getElementById('checkoutModal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = `
        <span class="close">&times;</span>
        <div class="purchase-success">
            <div class="success-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <div class="success-message">
                <h2>Order Placed Successfully!</h2>
                <p>Thank you for your purchase. Your order has been confirmed.</p>
            </div>
            
            <div class="order-details">
                <h3>Order Details</h3>
                <div class="order-info">
                    <div>
                        <span>Order ID:</span>
                        <strong>${order.id}</strong>
                    </div>
                    <div>
                        <span>Date:</span>
                        <strong>${order.date}</strong>
                    </div>
                    <div>
                        <span>Total Amount:</span>
                        <strong>₹${order.totalAmount.toLocaleString()}</strong>
                    </div>
                    <div>
                        <span>Status:</span>
                        <strong style="color: #059669;">${order.status}</strong>
                    </div>
                </div>
            </div>
            
            <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 2rem;">
                <a href="user-dashboard.html" class="btn btn-primary">
                    <i class="fas fa-user"></i> View Orders
                </a>
                <a href="comparison.html" class="btn btn-secondary">
                    <i class="fas fa-shopping-cart"></i> Continue Shopping
                </a>
            </div>
        </div>
    `;

    // Re-attach close event
    modal.querySelector('.close').addEventListener('click', () => {
        modal.style.display = 'none';
        window.location.href = 'index.html';
    });

    // Update cart display
    updateCartCount();
    loadCartItems();
    updateCartSummary();

    showNotification('Order placed successfully!', 'success');
}