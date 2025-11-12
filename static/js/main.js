// Main JavaScript for Kuseii's Apparel
// Common functionality and smooth transitions

// Smooth scroll functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart count
    updateCartCount();
    
    // Sticky navigation scroll effect
    const stickyNav = document.querySelector('.sticky-nav');
    if (stickyNav) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) {
                stickyNav.classList.add('scrolled');
            } else {
                stickyNav.classList.remove('scrolled');
            }
        });
    }
    
    // Parallax effect for hero section geometric shapes
    const heroShapes = document.querySelectorAll('.geometric-shape');
    if (heroShapes.length > 0) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            heroShapes.forEach((shape, index) => {
                const speed = (index + 1) * 0.2;
                const yPos = scrolled * speed;
                shape.style.transform = `translateY(${yPos}px)`;
            });
        }, { passive: true });
    }
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Scroll indicator click to scroll
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', function() {
            const featuredProducts = document.querySelector('.featured-products');
            if (featuredProducts) {
                featuredProducts.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }
    
    // Enhanced fade-in animation with staggered delays
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                // Add specific animations for product cards
                if (entry.target.classList.contains('product-card')) {
                    const delay = entry.target.dataset.delay || 0;
                    setTimeout(() => {
                        entry.target.style.animation = 'fadeInUp 0.8s ease-out forwards';
                    }, delay);
                }
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
    
    // Observe product cards individually for staggered animation
    document.querySelectorAll('.product-card').forEach((card, index) => {
        const productObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }, index * 150);
                }
            });
        }, { threshold: 0.2 });
        
        productObserver.observe(card);
    });
    
    // Enhanced product card hover effects
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        });
    });
    
    // Cursor effect for CTA buttons (optional premium touch)
    document.querySelectorAll('.cta-button, .btn-view').forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.cursor = 'pointer';
        });
    });
});

// Cart management
let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
let cartTotal = 0;

// Update cart count in navigation
function updateCartCount() {
    const totalItems = cartItems.reduce((total, item) => total + parseInt(item.quantity || 1), 0);
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(el => {
        el.textContent = totalItems;
    });
    
    // Store in session for cross-page functionality
    sessionStorage.setItem('cartTotal', totalItems);
}

// Add to cart function
function addToCart(productName, price, quantityId) {
    const quantity = parseInt(document.getElementById(quantityId).value) || 1;
    const existingItemIndex = cartItems.findIndex(item => item.productName === productName);
    
    if (existingItemIndex >= 0) {
        cartItems[existingItemIndex].quantity = parseInt(cartItems[existingItemIndex].quantity) + quantity;
        cartItems[existingItemIndex].total = cartItems[existingItemIndex].price * cartItems[existingItemIndex].quantity;
    } else {
        cartItems.push({
            productName: productName,
            price: price,
            quantity: quantity,
            total: price * quantity
        });
    }
    
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    updateCartCount();
    
    // Show success animation
    const notification = createNotification(`${quantity} ${productName}(s) added to cart!`);
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Create notification element
function createNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #4CAF50;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        font-weight: bold;
    `;
    notification.textContent = message;
    
    // Add animation keyframes
    if (!document.getElementById('notification-style')) {
        const style = document.createElement('style');
        style.id = 'notification-style';
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    return notification;
}

// Buy now function
function buyNow(productName, price, quantityId) {
    const quantity = parseInt(document.getElementById(quantityId).value) || 1;
    const total = price * quantity;
    
    // Redirect to checkout or show modal
    alert(`Buying ${quantity} × ${productName} for ₱${total.toLocaleString()}`);
}

// Mobile menu toggle
function toggleMobileMenu() {
    const nav = document.querySelector('nav ul');
    nav.classList.toggle('active');
}

// Search functionality
function handleSearch() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value;
                if (query.trim()) {
                    // In a real app, you'd redirect to search results
                    window.location.href = `/search?q=${encodeURIComponent(query)}`;
                }
            }
        });
    }
}

// Initialize search
handleSearch();

// Initialize cart count on load
updateCartCount();

