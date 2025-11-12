// Cart page specific JavaScript

document.addEventListener('DOMContentLoaded', function() {
    loadCartItems();
    updateCartDisplay();
});

function loadCartItems() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const cartItemsContainer = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');
    
    if (cartItems.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h2>Your cart is empty</h2>
                <p>Looks like you haven't added any items to your cart yet.</p>
                <a href="/shop" class="btn-shop">Start Shopping</a>
            </div>
        `;
        cartSummary.style.display = 'none';
        return;
    }
    
    cartItemsContainer.innerHTML = cartItems.map((item, index) => `
        <div class="cart-item" data-index="${index}">
            <img src="/static/images/${getImageName(item.productName)}" alt="${item.productName}">
            <div class="cart-item-info">
                <h3>${item.productName}</h3>
                <p>₱${item.price.toLocaleString()}</p>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
            </div>
        </div>
    `).join('');
    
    cartSummary.style.display = 'block';
    updateCartSummary();
}

function getImageName(productName) {
    const imageMap = {
        'Kuseii Cap': 'kap.jpg',
        'Casual T-Shirt': 'krown.jpg',
        'Denim Jeans': '111.jpeg',
        'Premium Hoodie': 'hoodie.jpg',
        'Kuseii Basketball Shoes': 'kshoes.jpg',
        'Premium Cotton Pants': 'pants.jpg'
    };
    return imageMap[productName] || '111.jpeg';
}

function updateQuantity(index, change) {
    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    
    if (cartItems[index]) {
        cartItems[index].quantity += change;
        
        if (cartItems[index].quantity <= 0) {
            cartItems.splice(index, 1);
        } else {
            cartItems[index].total = cartItems[index].price * cartItems[index].quantity;
        }
        
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        loadCartItems();
        updateCartDisplay();
    }
}

function removeItem(index) {
    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    cartItems.splice(index, 1);
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    loadCartItems();
    updateCartDisplay();
}

function updateCartSummary() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);
    const shipping = 100;
    const total = subtotal + shipping;
    
    document.getElementById('subtotal').textContent = `₱${subtotal.toLocaleString()}`;
    document.getElementById('shipping').textContent = `₱${shipping.toLocaleString()}`;
    document.getElementById('total').textContent = `₱${total.toLocaleString()}`;
}

function proceedToCheckout() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    
    if (cartItems.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    // Prepare checkout modal with all cart items
    const checkoutItemsHTML = cartItems.map(item => `
        <p>${item.quantity} × ${item.productName} - ₱${item.price.toLocaleString()} each</p>
    `).join('');
    
    document.getElementById('checkoutItems').innerHTML = checkoutItemsHTML;
    
    const total = cartItems.reduce((sum, item) => sum + item.total, 0) + 100;
    document.getElementById('checkoutTotal').innerHTML = `Total: ₱${total.toLocaleString()}`;
    
    document.getElementById('checkoutModal').style.display = 'flex';
}

function closeCheckout() {
    document.getElementById('checkoutModal').style.display = 'none';
}

function submitOrder() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    
    if (cartItems.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const orderDetails = cartItems.map(item => 
        `${item.quantity} × ${item.productName} - ₱${item.price.toLocaleString()} each\n`
    ).join('');
    
    const total = cartItems.reduce((sum, item) => sum + item.total, 0) + 100;
    
    alert(`Order placed successfully!\n\n${orderDetails}\nShipping: ₱100.00\nTotal: ₱${total.toLocaleString()}\n\nThank you for shopping with Kuseii's Apparel!`);
    
    // Clear cart
    localStorage.removeItem('cartItems');
    loadCartItems();
    updateCartDisplay();
    closeCheckout();
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('checkoutModal');
    if (event.target == modal) {
        closeCheckout();
    }
}
