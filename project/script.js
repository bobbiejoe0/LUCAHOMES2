// Global Variables
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    setupNavigation();
    setupAuth();
    setupCart();
    setupModals();
    setupForms();
    setupAnimations();
    updateCartDisplay();
    updateAuthDisplay();
    
    // Page-specific initializations
    if (window.location.pathname.includes('services.html')) {
        setupBookingSystem();
    }
    
    if (window.location.pathname.includes('products.html')) {
        setupProductFilters();
        setupProductDetails();
    }
    
    if (window.location.pathname.includes('gallery.html')) {
        setupGalleryLightbox();
    }
    
    if (window.location.pathname.includes('about.html')) {
        setupStatsAnimation();
    }
    
    if (window.location.pathname.includes('contact.html')) {
        setupContactForm();
    }
}

// Navigation Setup
function setupNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close mobile menu when clicking on links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (navbar) {
            if (window.scrollY > 100) {
                navbar.style.background = 'rgba(255, 255, 255, 0.98)';
                navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
            } else {
                navbar.style.background = 'rgba(255, 255, 255, 0.95)';
                navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
            }
        }
    });
}

// Authentication Setup
function setupAuth() {
    const authBtn = document.getElementById('auth-btn');
    const authModal = document.getElementById('auth-modal');
    
    if (authBtn) {
        authBtn.addEventListener('click', () => {
            if (isAuthenticated) {
                logout();
            } else {
                showModal('auth-modal');
            }
        });
    }
    
    // Auth tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            switchAuthTab(tabName);
        });
    });
    
    // Auth forms
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

function switchAuthTab(tabName) {
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });
    
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`${tabName}-form`).classList.add('active');
}

function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email') || e.target.querySelector('input[type="email"]').value;
    const password = formData.get('password') || e.target.querySelector('input[type="password"]').value;
    
    // Simulate login (replace with actual authentication)
    if (email && password) {
        isAuthenticated = true;
        currentUser = {
            email: email,
            name: email.split('@')[0],
            id: Date.now().toString()
        };
        
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        updateAuthDisplay();
        hideModal('auth-modal');
        showNotification('Login successful!', 'success');
    } else {
        showNotification('Please fill in all fields', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name') || e.target.querySelector('input[type="text"]').value;
    const email = formData.get('email') || e.target.querySelector('input[type="email"]').value;
    const phone = formData.get('phone') || e.target.querySelector('input[type="tel"]').value;
    const password = formData.get('password') || e.target.querySelector('input[type="password"]').value;
    
    // Basic validation
    if (!name || !email || !password) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    if (phone && !phone.startsWith('+234')) {
        showNotification('Phone number must start with +234', 'error');
        return;
    }
    
    // Simulate registration (replace with actual authentication)
    isAuthenticated = true;
    currentUser = {
        name: name,
        email: email,
        phone: phone,
        id: Date.now().toString()
    };
    
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    updateAuthDisplay();
    hideModal('auth-modal');
    showNotification('Registration successful!', 'success');
}

function logout() {
    isAuthenticated = false;
    currentUser = null;
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('currentUser');
    updateAuthDisplay();
    showNotification('Logged out successfully', 'success');
}

function updateAuthDisplay() {
    const authBtn = document.getElementById('auth-btn');
    if (authBtn) {
        authBtn.textContent = isAuthenticated ? 'Logout' : 'Login';
    }
}

// Cart Setup
function setupCart() {
    const cartBtns = document.querySelectorAll('#cart-btn, #mobile-cart-btn');
    
    cartBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            showModal('cart-modal');
            updateCartModal();
        });
    });
    
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const product = e.target.dataset.product;
            const price = parseInt(e.target.dataset.price);
            const category = e.target.dataset.category || 'general';
            
            addToCart({
                id: Date.now().toString(),
                name: product,
                price: price,
                category: category,
                quantity: 1
            });
        });
    });
    
    // Cart actions
    const clearCartBtn = document.getElementById('clear-cart');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
}

function addToCart(item) {
    const existingItem = cart.find(cartItem => cartItem.name === item.name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(item);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    showNotification(`${item.name} added to cart!`, 'success');
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartModal();
}

function clearCart() {
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();
    updateCartModal();
    showNotification('Cart cleared', 'success');
}

function updateCartDisplay() {
    const cartCounts = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    cartCounts.forEach(count => {
        count.textContent = totalItems;
        count.style.display = totalItems > 0 ? 'flex' : 'none';
    });
}

function updateCartModal() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    
    if (!cartItems || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666;">Your cart is empty</p>';
        cartTotal.textContent = '0';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">₦${item.price.toLocaleString()} x ${item.quantity}</p>
            </div>
            <button class="remove-item" onclick="removeFromCart('${item.id}')">Remove</button>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toLocaleString();
}

function handleCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    if (!isAuthenticated) {
        hideModal('cart-modal');
        showModal('auth-modal');
        showNotification('Please login to checkout', 'warning');
        return;
    }
    
    // Simulate checkout process
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Here you would integrate with Flutterwave or other payment processor
    const paymentMethod = confirm('Choose payment method:\nOK for Online Payment\nCancel for Pay on Pickup');
    
    if (paymentMethod) {
        // Simulate online payment
        setTimeout(() => {
            clearCart();
            hideModal('cart-modal');
            showNotification('Payment successful! Order confirmed.', 'success');
        }, 2000);
        
        showNotification('Processing payment...', 'info');
    } else {
        // Pay on pickup
        clearCart();
        hideModal('cart-modal');
        showNotification('Order confirmed! Pay on pickup at our Lagos salon.', 'success');
    }
}

// Modal Setup
function setupModals() {
    // Close modal when clicking on close button or outside modal
    document.querySelectorAll('.modal').forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                hideModal(modal.id);
            });
        }
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal(modal.id);
            }
        });
    });
    
    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(modal => {
                if (modal.style.display === 'block') {
                    hideModal(modal.id);
                }
            });
        }
    });
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Forms Setup
function setupForms() {
    // Newsletter forms
    document.querySelectorAll('.newsletter-form').forEach(form => {
        form.addEventListener('submit', handleNewsletterSignup);
    });
}

function handleNewsletterSignup(e) {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    
    if (email) {
        // Simulate newsletter signup
        showNotification('Successfully subscribed to newsletter!', 'success');
        e.target.reset();
    } else {
        showNotification('Please enter a valid email address', 'error');
    }
}

// Booking System (Services Page)
function setupBookingSystem() {
    const bookingModal = document.getElementById('booking-modal');
    const bookingForm = document.getElementById('booking-form');
    const serviceSelect = document.getElementById('service-select');
    const bookingTotal = document.getElementById('booking-total');
    
    // Book service buttons
    document.querySelectorAll('.book-service').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const service = e.target.dataset.service;
            const price = e.target.dataset.price;
            
            if (serviceSelect) {
                serviceSelect.innerHTML = `<option value="${service}" data-price="${price}">${service} - ₦${parseInt(price).toLocaleString()}</option>`;
                serviceSelect.value = service;
            }
            
            if (bookingTotal) {
                bookingTotal.textContent = parseInt(price).toLocaleString();
            }
            
            showModal('booking-modal');
        });
    });
    
    // Set minimum date to today
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
    
    // Booking form submission
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmission);
    }
}

function handleBookingSubmission(e) {
    e.preventDefault();
    
    if (!isAuthenticated) {
        hideModal('booking-modal');
        showModal('auth-modal');
        showNotification('Please login to book an appointment', 'warning');
        return;
    }
    
    const formData = new FormData(e.target);
    const bookingData = {
        service: document.getElementById('service-select').value,
        date: document.getElementById('booking-date').value,
        time: document.getElementById('booking-time').value,
        name: document.getElementById('client-name').value,
        email: document.getElementById('client-email').value,
        phone: document.getElementById('client-phone').value,
        notes: document.getElementById('booking-notes').value,
        payment: document.querySelector('input[name="payment"]:checked').value,
        total: document.getElementById('booking-total').textContent,
        userId: currentUser.id,
        status: 'pending',
        id: Date.now().toString()
    };
    
    // Basic validation
    if (!bookingData.service || !bookingData.date || !bookingData.time || !bookingData.name || !bookingData.email) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Validate future date
    const selectedDate = new Date(bookingData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        showNotification('Please select a future date', 'error');
        return;
    }
    
    // Show loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.loading-spinner');
    
    btnText.style.display = 'none';
    spinner.style.display = 'inline';
    submitBtn.disabled = true;
    
    // Simulate booking process
    setTimeout(() => {
        // Save booking (in real app, send to backend)
        const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
        bookings.push(bookingData);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        
        // Reset form and hide modal
        e.target.reset();
        hideModal('booking-modal');
        
        // Reset button
        btnText.style.display = 'inline';
        spinner.style.display = 'none';
        submitBtn.disabled = false;
        
        if (bookingData.payment === 'online') {
            showNotification('Booking confirmed! Redirecting to payment...', 'success');
            // Here you would redirect to Flutterwave or payment processor
        } else {
            showNotification('Booking confirmed! Pay on arrival.', 'success');
        }
    }, 2000);
}

// Product Filters (Products Page)
function setupProductFilters() {
    const categoryFilter = document.getElementById('category-filter');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            const selectedCategory = e.target.value;
            filterProducts(selectedCategory);
        });
    }
}

function filterProducts(category) {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        const productCategory = card.dataset.category;
        
        if (category === 'all' || productCategory === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Product Details (Products Page)
function setupProductDetails() {
    const productModal = document.getElementById('product-modal');
    const productDetails = document.getElementById('product-details');
    
    // Product details data
    const productDetailsData = {
        'kinky-curly-wig': {
            name: 'Kinky Curly Wig',
            price: '₦25,000',
            rating: '⭐⭐⭐⭐⭐ (4.8)',
            description: '100% human hair, heat-resistant and natural-looking kinky curly texture perfect for any occasion.',
            ingredients: 'Premium human hair, silk cap construction',
            reviews: [
                'Amaka: "This wig looks so natural! Love it!" ⭐⭐⭐⭐⭐',
                'Funmi: "Great quality and comfortable to wear." ⭐⭐⭐⭐⭐',
                'Kemi: "Perfect curls and easy to style." ⭐⭐⭐⭐⭐'
            ]
        },
        'lace-front-wig': {
            name: 'Lace-Front Wig',
            price: '₦30,000',
            rating: '⭐⭐⭐⭐⭐ (4.9)',
            description: 'Natural look with easy styling. Premium lace-front construction for seamless hairline appearance.',
            ingredients: 'Virgin human hair, Swiss lace front',
            reviews: [
                'Tolu: "The lace front is invisible! Amazing!" ⭐⭐⭐⭐⭐',
                'Bisi: "Best wig I\'ve ever bought." ⭐⭐⭐⭐⭐',
                'Yemi: "Looks like my natural hair!" ⭐⭐⭐⭐⭐'
            ]
        },
        'shea-butter-cream': {
            name: 'Shea Butter Cream',
            price: '₦8,000',
            rating: '⭐⭐⭐⭐⭐ (4.9)',
            description: 'Moisturizes hair and skin with pure African shea butter. Rich, nourishing formula for daily use.',
            ingredients: 'Pure shea butter, coconut oil, vitamin E',
            reviews: [
                'Chioma: "My skin has never been softer!" ⭐⭐⭐⭐⭐',
                'Ngozi: "Perfect for Nigerian weather." ⭐⭐⭐⭐⭐',
                'Amara: "Love the natural ingredients!" ⭐⭐⭐⭐⭐'
            ]
        }
        // Add more product details as needed
    };
    
    document.querySelectorAll('.view-details').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.target.dataset.product;
            const product = productDetailsData[productId];
            
            if (product && productDetails) {
                productDetails.innerHTML = `
                    <h3>${product.name}</h3>
                    <p class="price">${product.price}</p>
                    <div class="rating">${product.rating}</div>
                    <p class="description">${product.description}</p>
                    <h4>Ingredients:</h4>
                    <p>${product.ingredients}</p>
                    <h4>Customer Reviews:</h4>
                    <div class="reviews">
                        ${product.reviews.map(review => `<p class="review">${review}</p>`).join('')}
                    </div>
                    <button class="btn-primary add-to-cart" data-product="${product.name}" data-price="${product.price.replace('₦', '').replace(',', '')}">
                        Add to Cart
                    </button>
                `;
                
                // Add event listener to the new add to cart button
                const newAddToCartBtn = productDetails.querySelector('.add-to-cart');
                if (newAddToCartBtn) {
                    newAddToCartBtn.addEventListener('click', (e) => {
                        const product = e.target.dataset.product;
                        const price = parseInt(e.target.dataset.price);
                        
                        addToCart({
                            id: Date.now().toString(),
                            name: product,
                            price: price,
                            category: 'product',
                            quantity: 1
                        });
                    });
                }
                
                showModal('product-modal');
            }
        });
    });
}

// Gallery Lightbox (Gallery Page)
function setupGalleryLightbox() {
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    
    const galleryItems = document.querySelectorAll('.gallery-item img');
    let currentImageIndex = 0;
    
    galleryItems.forEach((img, index) => {
        img.addEventListener('click', () => {
            currentImageIndex = index;
            showLightbox(img);
        });
    });
    
    function showLightbox(img) {
        if (lightboxModal && lightboxImage && lightboxCaption) {
            lightboxImage.src = img.src;
            lightboxCaption.textContent = img.alt;
            lightboxModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }
    
    function hideLightbox() {
        if (lightboxModal) {
            lightboxModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }
    
    if (lightboxClose) {
        lightboxClose.addEventListener('click', hideLightbox);
    }
    
    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                hideLightbox();
            }
        });
    }
    
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => {
            currentImageIndex = (currentImageIndex - 1 + galleryItems.length) % galleryItems.length;
            showLightbox(galleryItems[currentImageIndex]);
        });
    }
    
    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => {
            currentImageIndex = (currentImageIndex + 1) % galleryItems.length;
            showLightbox(galleryItems[currentImageIndex]);
        });
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (lightboxModal && lightboxModal.style.display === 'block') {
            if (e.key === 'ArrowLeft') {
                lightboxPrev.click();
            } else if (e.key === 'ArrowRight') {
                lightboxNext.click();
            } else if (e.key === 'Escape') {
                hideLightbox();
            }
        }
    });
}

// Stats Animation (About Page)
function setupStatsAnimation() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    function animateCounter(element, target) {
        let current = 0;
        const increment = target / 100;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current);
        }, 20);
    }
    
    // Intersection Observer for stats animation
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.dataset.target);
                animateCounter(entry.target, target);
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => {
        statsObserver.observe(stat);
    });
}

// Contact Form (Contact Page)
function setupContactForm() {
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmission);
    }
}

function handleContactSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const contactData = {
        name: formData.get('name') || e.target.querySelector('#contact-name').value,
        email: formData.get('email') || e.target.querySelector('#contact-email').value,
        phone: formData.get('phone') || e.target.querySelector('#contact-phone').value,
        subject: formData.get('subject') || e.target.querySelector('#contact-subject').value,
        message: formData.get('message') || e.target.querySelector('#contact-message').value,
        newsletter: formData.get('newsletter') || e.target.querySelector('#newsletter-signup').checked,
        timestamp: new Date().toISOString()
    };
    
    // Basic validation
    if (!contactData.name || !contactData.email || !contactData.message) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactData.email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Show loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.loading-spinner');
    
    btnText.style.display = 'none';
    spinner.style.display = 'inline';
    submitBtn.disabled = true;
    
    // Simulate form submission
    setTimeout(() => {
        // Save contact message (in real app, send to backend)
        const messages = JSON.parse(localStorage.getItem('contactMessages')) || [];
        messages.push(contactData);
        localStorage.setItem('contactMessages', JSON.stringify(messages));
        
        // Reset form
        e.target.reset();
        
        // Reset button
        btnText.style.display = 'inline';
        spinner.style.display = 'none';
        submitBtn.disabled = false;
        
        showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
        
        if (contactData.newsletter) {
            showNotification('You\'ve been subscribed to our newsletter!', 'info');
        }
    }, 2000);
}

// Animations Setup
function setupAnimations() {
    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.service-card, .product-card, .testimonial-card, .value-card, .team-card, .faq-item').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease';
        observer.observe(card);
    });
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 600;
        max-width: 300px;
        word-wrap: break-word;
        animation: slideIn 0.3s ease;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 5000);
    
    // Add click to dismiss
    notification.addEventListener('click', () => {
        notification.remove();
    });
}

function getNotificationColor(type) {
    switch (type) {
        case 'success': return '#48bb78';
        case 'error': return '#f56565';
        case 'warning': return '#ed8936';
        case 'info': return '#667eea';
        default: return '#667eea';
    }
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Smooth scrolling for anchor links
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

// Lazy loading for images
function setupLazyLoading() {
    const images = document.querySelectorAll('img[loading="lazy"]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.style.opacity = '1';
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => {
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.3s ease';
            imageObserver.observe(img);
        });
    }
}

// Initialize lazy loading
setupLazyLoading();

// Service Worker Registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Error handling for images
document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', function() {
        this.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlIG5vdCBhdmFpbGFibGU8L3RleHQ+PC9zdmc+';
        this.alt = 'Image not available';
    });
});

// Performance monitoring
window.addEventListener('load', () => {
    if ('performance' in window) {
        const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
        console.log(`Page load time: ${loadTime}ms`);
    }
});

// Accessibility improvements
document.addEventListener('keydown', (e) => {
    // Skip to main content with Tab key
    if (e.key === 'Tab' && !e.shiftKey && document.activeElement === document.body) {
        const mainContent = document.querySelector('main') || document.querySelector('.hero');
        if (mainContent) {
            mainContent.focus();
            e.preventDefault();
        }
    }
});

// Add focus indicators for keyboard navigation
const style2 = document.createElement('style');
style2.textContent = `
    .nav-link:focus,
    .btn-primary:focus,
    .btn-secondary:focus,
    .btn-outline:focus,
    button:focus,
    input:focus,
    select:focus,
    textarea:focus {
        outline: 2px solid #667eea;
        outline-offset: 2px;
    }
`;
document.head.appendChild(style2);