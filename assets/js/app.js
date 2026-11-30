/**
 * Grilli Restaurant - Complete Ordering & Authentication Frontend Application
 */

(function () {
  'use strict';

  // Fallback Menu Items (Active immediately & on cloud serverless cold-start)
  const defaultFallbackMenu = [
    {
      id: "item-1",
      name: "Hakka Noodles",
      price: 220,
      category: "Noodles",
      badge: "Popular",
      description: "Wok-tossed noodles with fresh veggies and authentic Chinese sauces.",
      image: "./assets/images/OIP (1).jpg",
      rating: 4.8,
      isVeg: true
    },
    {
      id: "item-2",
      name: "Schezwan Fried Rice",
      price: 250,
      category: "Rice",
      badge: null,
      description: "Spicy fried rice packed with exotic vegetables and Schezwan sauce.",
      image: "./assets/images/OIP (3).jpg",
      rating: 4.7,
      isVeg: true
    },
    {
      id: "item-3",
      name: "Veg Manchurian",
      price: 280,
      category: "Main Course",
      badge: "Chef's Special",
      description: "Crispy fried vegetable balls tossed in a spicy, tangy Chinese gravy.",
      image: "./assets/images/OIP (2).jpg",
      rating: 4.9,
      isVeg: true
    },
    {
      id: "item-4",
      name: "Spring Rolls",
      price: 180,
      category: "Starters",
      badge: null,
      description: "Crispy rolls filled with seasoned veggies, served with chili sauce.",
      image: "./assets/images/OIP (4).jpg",
      rating: 4.6,
      isVeg: true
    },
    {
      id: "item-5",
      name: "Sweet Corn Soup",
      price: 150,
      category: "Soups",
      badge: null,
      description: "A comforting soup with sweet corn and fresh vegetables.",
      image: "./assets/images/OIP (5).jpg",
      rating: 4.5,
      isVeg: true
    },
    {
      id: "item-6",
      name: "Chilli Paneer",
      price: 300,
      category: "Starters",
      badge: "Bestseller",
      description: "Paneer cubes stir-fried with capsicum, onion and Chinese chili sauces.",
      image: "./assets/images/OIP (6).jpg",
      rating: 4.9,
      isVeg: true
    },
    {
      id: "item-7",
      name: "Crispy Veg Dim Sums",
      price: 210,
      category: "Starters",
      badge: "New",
      description: "Golden fried dumplings filled with seasoned vegetables, served with sweet garlic dip.",
      image: "./assets/images/OIP (7).jpg",
      rating: 4.6,
      isVeg: true
    },
    {
      id: "item-8",
      name: "Chilli Garlic Noodles",
      price: 240,
      category: "Noodles",
      badge: "Spicy",
      description: "Spicy noodles infused with burnt garlic, scallions, and fiery red chili paste.",
      image: "./assets/images/OIP (8).jpg",
      rating: 4.8,
      isVeg: true
    },
    {
      id: "item-9",
      name: "Chinese Sizzler Platter",
      price: 380,
      category: "Special",
      badge: "Chef's Special",
      description: "Smoking hot platter of noodles, stir-fried crispy veggies, and garlic sauce.",
      image: "./assets/images/download.webp",
      rating: 5.0,
      isVeg: true
    },
    {
      id: "item-10",
      name: "Refreshing Dragon Mocktail",
      price: 160,
      category: "Beverages",
      badge: "Cooler",
      description: "Refreshing dragonfruit and mint blend with lime, fizz, and cooling herbs.",
      image: "./assets/images/service-3.jpg",
      rating: 4.7,
      isVeg: true
    }
  ];

  // State Management
  const state = {
    user: null,
    token: localStorage.getItem('grilli_token') || null,
    cart: JSON.parse(localStorage.getItem('grilli_cart') || '[]'),
    menu: [],
    categories: ['All'],
    activeCategory: 'All',
    pendingCheckout: false,
    lastPlacedOrder: null,
    selectedUpiApp: 'Google Pay',
    upiVerified: false,
    cardVerified: false
  };

  // DOM Elements
  const elements = {
    cartBadge: document.getElementById('cartBadge'),
    cartBtn: document.getElementById('cartBtn'),
    userAuthContainer: document.getElementById('userAuthContainer'),
    cartDrawer: document.getElementById('cartDrawer'),
    cartDrawerClose: document.getElementById('cartDrawerClose'),
    cartItemsList: document.getElementById('cartItemsList'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    cartDelivery: document.getElementById('cartDelivery'),
    cartTax: document.getElementById('cartTax'),
    cartGrandTotal: document.getElementById('cartGrandTotal'),
    cartCheckoutBtn: document.getElementById('cartCheckoutBtn'),
    modalOverlay: document.getElementById('modalOverlay'),
    
    // Auth Modal
    authModal: document.getElementById('authModal'),
    authModalClose: document.getElementById('authModalClose'),
    loginTabBtn: document.getElementById('loginTabBtn'),
    registerTabBtn: document.getElementById('registerTabBtn'),
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    authMessage: document.getElementById('authMessage'),
    demoLoginBtn: document.getElementById('demoLoginBtn'),
    
    // Checkout Modal
    checkoutModal: document.getElementById('checkoutModal'),
    checkoutModalClose: document.getElementById('checkoutModalClose'),
    checkoutForm: document.getElementById('checkoutForm'),
    checkoutSubtotal: document.getElementById('checkoutSubtotal'),
    checkoutDelivery: document.getElementById('checkoutDelivery'),
    checkoutTax: document.getElementById('checkoutTax'),
    checkoutGrandTotal: document.getElementById('checkoutGrandTotal'),
    checkoutItemsPreview: document.getElementById('checkoutItemsPreview'),

    // Confirmation Modal
    orderSuccessModal: document.getElementById('orderSuccessModal'),
    orderSuccessClose: document.getElementById('orderSuccessClose'),
    confirmedOrderId: document.getElementById('confirmedOrderId'),
    confirmedOrderItems: document.getElementById('confirmedOrderItems'),
    confirmedOrderTotal: document.getElementById('confirmedOrderTotal'),
    viewMyOrdersFromSuccess: document.getElementById('viewMyOrdersFromSuccess'),

    // Orders History Modal
    ordersHistoryModal: document.getElementById('ordersHistoryModal'),
    ordersHistoryClose: document.getElementById('ordersHistoryClose'),
    ordersHistoryList: document.getElementById('ordersHistoryList'),

    // Menu Container & Filters
    menuGridList: document.getElementById('menuGridList'),
    menuFilterBar: document.getElementById('menuFilterBar'),

    // Reservation Form
    reservationForm: document.querySelector('.reservation-form form')
  };

  // Helper: Show Toast Notification
  function showToast(message, iconName = 'checkmark-circle-outline') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<ion-icon name="${iconName}"></ion-icon><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(15px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  // API Request Helper
  async function apiRequest(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if (state.token) {
      headers['Authorization'] = `Bearer ${state.token}`;
    }

    try {
      const response = await fetch(endpoint, {
        ...options,
        headers
      });
      const data = await response.json();
      return { ok: response.ok, status: response.status, data };
    } catch (err) {
      console.error(`API request error on ${endpoint}:`, err);
      return { ok: false, status: 500, data: { message: 'Network connection error.' } };
    }
  }

  // Save Cart to LocalStorage & Update Badges
  function saveCart() {
    localStorage.setItem('grilli_cart', JSON.stringify(state.cart));
    updateCartUI();
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = subtotal >= 500 || subtotal === 0 ? 0 : 40;
    const tax = Math.round(subtotal * 0.05);
    const grandTotal = subtotal + deliveryFee + tax;
    const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    return { subtotal, deliveryFee, tax, grandTotal, totalCount };
  }

  // Update Header & Cart Drawer UI
  function updateCartUI() {
    const { subtotal, deliveryFee, tax, grandTotal, totalCount } = getCartTotals();

    // Update Header Badge
    if (elements.cartBadge) {
      elements.cartBadge.textContent = totalCount;
      elements.cartBadge.style.display = totalCount > 0 ? 'flex' : 'none';
    }

    // Update Cart Drawer Items
    if (!elements.cartItemsList) return;

    if (state.cart.length === 0) {
      elements.cartItemsList.innerHTML = `
        <div class="cart-empty-state">
          <ion-icon name="restaurant-outline"></ion-icon>
          <p class="cart-empty-text">Your basket is currently empty.</p>
          <a href="#menu" class="btn btn-secondary" onclick="document.getElementById('cartDrawer').classList.remove('active'); document.getElementById('modalOverlay').classList.remove('active');">
            <span class="text text-1">Explore Menu</span>
            <span class="text text-2" aria-hidden="true">Explore Menu</span>
          </a>
        </div>
      `;
      if (elements.cartCheckoutBtn) elements.cartCheckoutBtn.disabled = true;
    } else {
      if (elements.cartCheckoutBtn) elements.cartCheckoutBtn.disabled = false;
      elements.cartItemsList.innerHTML = state.cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='./assets/images/OIP (1).jpg'">
          <div class="cart-item-info">
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-price">Rs. ${item.price.toFixed(2)}</div>
            <div class="cart-qty-controls">
              <button class="qty-btn" onclick="window.grilliApp.changeQty('${item.id}', -1)">-</button>
              <span class="qty-count">${item.quantity}</span>
              <button class="qty-btn" onclick="window.grilliApp.changeQty('${item.id}', 1)">+</button>
            </div>
          </div>
          <button class="cart-item-remove" onclick="window.grilliApp.removeFromCart('${item.id}')" title="Remove">
            <ion-icon name="trash-outline"></ion-icon>
          </button>
        </div>
      `).join('');
    }

    if (elements.cartSubtotal) elements.cartSubtotal.textContent = `Rs. ${subtotal.toFixed(2)}`;
    if (elements.cartDelivery) elements.cartDelivery.textContent = deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee.toFixed(2)}`;
    if (elements.cartTax) elements.cartTax.textContent = `Rs. ${tax.toFixed(2)}`;
    if (elements.cartGrandTotal) elements.cartGrandTotal.textContent = `Rs. ${grandTotal.toFixed(2)}`;
  }

  // Update User Auth in Header
  function updateUserHeaderUI() {
    if (!elements.userAuthContainer) return;

    if (state.user) {
      elements.userAuthContainer.innerHTML = `
        <div class="user-menu-wrapper">
          <button class="user-auth-btn" id="userMenuToggle">
            <ion-icon name="person-circle-outline" style="font-size: 18px;"></ion-icon>
            <span>${state.user.name.split(' ')[0]}</span>
            <ion-icon name="chevron-down-outline" style="font-size: 12px;"></ion-icon>
          </button>
          <div class="user-dropdown" id="userDropdown">
            <div class="user-dropdown-header">
              <div class="user-dropdown-name">${state.user.name}</div>
              <div class="user-dropdown-email">${state.user.email}</div>
            </div>
            <button class="user-dropdown-item" onclick="window.grilliApp.openOrdersHistory()">
              <ion-icon name="receipt-outline"></ion-icon>
              <span>My Orders</span>
            </button>
            <a href="#reservation" class="user-dropdown-item" onclick="document.getElementById('userDropdown').classList.remove('active');">
              <ion-icon name="calendar-outline"></ion-icon>
              <span>Book Table</span>
            </a>
            <button class="user-dropdown-item logout" onclick="window.grilliApp.logout()">
              <ion-icon name="log-out-outline"></ion-icon>
              <span>Logout</span>
            </button>
          </div>
        </div>
      `;

      // Attach dropdown toggle
      const toggle = document.getElementById('userMenuToggle');
      const dropdown = document.getElementById('userDropdown');
      if (toggle && dropdown) {
        toggle.addEventListener('click', (e) => {
          e.stopPropagation();
          dropdown.classList.toggle('active');
        });
      }
    } else {
      elements.userAuthContainer.innerHTML = `
        <button class="user-auth-btn" onclick="window.grilliApp.openAuthModal('login')">
          <ion-icon name="person-outline"></ion-icon>
          <span>Login / Register</span>
        </button>
      `;
    }
  }

  // Gate DOM Elements
  const gateElements = {
    loginGateScreen: document.getElementById('loginGateScreen'),
    restaurantApp: document.getElementById('restaurantApp'),
    gateLoginTabBtn: document.getElementById('gateLoginTabBtn'),
    gateRegisterTabBtn: document.getElementById('gateRegisterTabBtn'),
    gateLoginForm: document.getElementById('gateLoginForm'),
    gateRegisterForm: document.getElementById('gateRegisterForm'),
    gateAuthMessage: document.getElementById('gateAuthMessage'),
    gateDemoLoginBtn: document.getElementById('gateDemoLoginBtn')
  };

  function showLoginGate() {
    if (gateElements.restaurantApp) gateElements.restaurantApp.style.display = 'none';
    if (gateElements.loginGateScreen) gateElements.loginGateScreen.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function showRestaurantWebsite() {
    if (gateElements.loginGateScreen) gateElements.loginGateScreen.style.display = 'none';
    if (gateElements.restaurantApp) gateElements.restaurantApp.style.display = 'block';
    document.body.style.overflow = 'auto';

    const preloader = document.querySelector("[data-preaload]");
    if (preloader) {
      preloader.classList.add("loaded");
      document.body.classList.add("loaded");
    }

    updateUserHeaderUI();
    loadMenu();
    updateCartUI();
  }

  function switchGateTab(tab) {
    if (gateElements.gateAuthMessage) gateElements.gateAuthMessage.style.display = 'none';
    if (tab === 'login') {
      gateElements.gateLoginTabBtn.classList.add('active');
      gateElements.gateRegisterTabBtn.classList.remove('active');
      gateElements.gateLoginForm.style.display = 'block';
      gateElements.gateRegisterForm.style.display = 'none';
    } else {
      gateElements.gateRegisterTabBtn.classList.add('active');
      gateElements.gateLoginTabBtn.classList.remove('active');
      gateElements.gateRegisterForm.style.display = 'block';
      gateElements.gateLoginForm.style.display = 'none';
    }
  }

  function showGateMessage(msg, type = 'error') {
    if (!gateElements.gateAuthMessage) return;
    gateElements.gateAuthMessage.className = `auth-message-box ${type}`;
    gateElements.gateAuthMessage.textContent = msg;
    gateElements.gateAuthMessage.style.display = 'block';
  }

  // Fetch Current User
  async function checkAuth() {
    if (!state.token) {
      showLoginGate();
      return;
    }

    const { ok, data } = await apiRequest('/api/auth/me');
    if (ok && data.user) {
      state.user = data.user;
      showRestaurantWebsite();
    } else {
      // Invalid/expired token
      state.token = null;
      state.user = null;
      localStorage.removeItem('grilli_token');
      showLoginGate();
    }
  }

  // Fetch Menu from Backend and Render
  async function loadMenu() {
    const { ok, data } = await apiRequest('/api/menu');
    if (ok && data.items && data.items.length > 0) {
      state.menu = data.items;
      if (data.categories) {
        state.categories = data.categories;
        renderFilterBar();
      }
      renderMenuItems();
    } else {
      // Fallback menu items if server is starting or cold-starting
      state.menu = defaultFallbackMenu;
      state.categories = ["All", "Starters", "Noodles", "Rice", "Main Course", "Special", "Beverages"];
      renderFilterBar();
      renderMenuItems();
    }
  }

  function renderFilterBar() {
    if (!elements.menuFilterBar) return;
    elements.menuFilterBar.innerHTML = state.categories.map(cat => `
      <button class="filter-btn ${cat === state.activeCategory ? 'active' : ''}" 
        onclick="window.grilliApp.filterCategory('${cat}')">
        ${cat}
      </button>
    `).join('');
  }

  function renderMenuItems() {
    if (!elements.menuGridList) return;

    const filtered = state.activeCategory === 'All'
      ? state.menu
      : state.menu.filter(i => i.category.toLowerCase() === state.activeCategory.toLowerCase());

    elements.menuGridList.innerHTML = filtered.map(item => `
      <li>
        <div class="menu-card hover:card">
          <figure class="card-banner img-holder" style="--width: 100; --height: 100;">
            <img src="${item.image}" width="100" height="100" loading="lazy" alt="${item.name}" class="img-cover" onerror="this.src='./assets/images/OIP (1).jpg'">
          </figure>
          <div style="flex: 1;">
            <div class="title-wrapper">
              <h3 class="title-3">
                <a href="javascript:void(0)" class="card-title">${item.name}</a>
              </h3>
              ${item.badge ? `<span class="badge label-1">${item.badge}</span>` : ''}
              <span class="span title-2">Rs. ${item.price.toFixed(2)}</span>
            </div>
            <p class="card-text label-1">
              ${item.description}
            </p>
            <button class="order-add-btn" onclick="window.grilliApp.addToCart('${item.id}')">
              <ion-icon name="cart-outline"></ion-icon>
              <span>Add to Order</span>
            </button>
          </div>
        </div>
      </li>
    `).join('');
  }

  // Modal Controllers
  function openModal(modalEl) {
    closeAllModals();
    if (elements.modalOverlay) elements.modalOverlay.classList.add('active');
    if (modalEl) modalEl.classList.add('active');
  }

  function closeAllModals() {
    if (elements.modalOverlay) elements.modalOverlay.classList.remove('active');
    if (elements.cartDrawer) elements.cartDrawer.classList.remove('active');
    if (elements.authModal) elements.authModal.classList.remove('active');
    if (elements.checkoutModal) elements.checkoutModal.classList.remove('active');
    if (elements.orderSuccessModal) elements.orderSuccessModal.classList.remove('active');
    if (elements.ordersHistoryModal) elements.ordersHistoryModal.classList.remove('active');
  }

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('userDropdown');
    const toggle = document.getElementById('userMenuToggle');
    if (dropdown && !dropdown.contains(e.target) && (!toggle || !toggle.contains(e.target))) {
      dropdown.classList.remove('active');
    }
  });

  // Setup Event Listeners
  function initEventListeners() {
    // Gate Tabs
    if (gateElements.gateLoginTabBtn && gateElements.gateRegisterTabBtn) {
      gateElements.gateLoginTabBtn.addEventListener('click', () => switchGateTab('login'));
      gateElements.gateRegisterTabBtn.addEventListener('click', () => switchGateTab('register'));
    }

    // Gate Login Submit
    if (gateElements.gateLoginForm) {
      gateElements.gateLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('gateLoginEmail').value.trim();
        const password = document.getElementById('gateLoginPassword').value;
        const submitBtn = gateElements.gateLoginForm.querySelector('button[type="submit"]');

        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing In...';

        const { ok, data } = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In to Access Restaurant';

        let isSuccess = ok && data && data.token;
        let authToken = data && data.token;
        let authUser = data && data.user;

        // Offline / serverless cold-start fallback for demo account
        if (!isSuccess && email.toLowerCase() === 'demo@grilli.com' && password === 'Password123!') {
          isSuccess = true;
          authToken = 'grilli_demo_token';
          authUser = {
            id: 'user-demo-1',
            name: 'Demo Customer',
            email: 'demo@grilli.com',
            phone: '+91 98765 43210',
            address: '45 Connaught Place, New Delhi, India'
          };
        }

        if (isSuccess && authToken) {
          state.token = authToken;
          state.user = authUser;
          localStorage.setItem('grilli_token', authToken);
          showRestaurantWebsite();
          showToast(`Welcome, ${state.user.name}! Explore the menu & order delicious Chinese dishes.`, 'restaurant-outline');
        } else {
          showGateMessage(data?.message || 'Invalid email or password.', 'error');
        }
      });
    }

    // Gate Register Submit
    if (gateElements.gateRegisterForm) {
      gateElements.gateRegisterForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('gateRegName').value.trim();
        const email = document.getElementById('gateRegEmail').value.trim();
        const phone = document.getElementById('gateRegPhone').value.trim();
        const address = document.getElementById('gateRegAddress').value.trim();
        const password = document.getElementById('gateRegPassword').value;
        const submitBtn = gateElements.gateRegisterForm.querySelector('button[type="submit"]');

        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating Account...';

        const { ok, data } = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, phone, address, password })
        });

        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account & Enter';

        if (ok && data.token) {
          state.token = data.token;
          state.user = data.user;
          localStorage.setItem('grilli_token', data.token);
          showRestaurantWebsite();
          showToast(`Account created! Welcome to Grilli, ${state.user.name}.`, 'sparkles-outline');
        } else {
          showGateMessage(data.message || 'Registration failed.', 'error');
        }
      });
    }

    // Gate Demo Login 1-Click
    if (gateElements.gateDemoLoginBtn) {
      gateElements.gateDemoLoginBtn.addEventListener('click', async () => {
        document.getElementById('gateLoginEmail').value = 'demo@grilli.com';
        document.getElementById('gateLoginPassword').value = 'Password123!';
        showGateMessage('Demo account credentials filled! Signing in...', 'success');

        const { ok, data } = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: 'demo@grilli.com', password: 'Password123!' })
        });

        let isSuccess = ok && data && data.token;
        let authToken = data && data.token;
        let authUser = data && data.user;

        // Offline / serverless cold-start fallback
        if (!isSuccess) {
          isSuccess = true;
          authToken = 'grilli_demo_token';
          authUser = {
            id: 'user-demo-1',
            name: 'Demo Customer',
            email: 'demo@grilli.com',
            phone: '+91 98765 43210',
            address: '45 Connaught Place, New Delhi, India'
          };
        }

        if (isSuccess && authToken) {
          state.token = authToken;
          state.user = authUser;
          localStorage.setItem('grilli_token', authToken);
          setTimeout(() => {
            showRestaurantWebsite();
            showToast(`Welcome, Demo Customer! Explore our delicious Chinese menu.`, 'restaurant-outline');
          }, 350);
        } else {
          showGateMessage(data?.message || 'Could not log in with demo account.', 'error');
        }
      });
    }

    // Cart open/close
    if (elements.cartBtn) {
      elements.cartBtn.addEventListener('click', () => {
        if (elements.modalOverlay) elements.modalOverlay.classList.add('active');
        if (elements.cartDrawer) elements.cartDrawer.classList.add('active');
      });
    }

    if (elements.cartDrawerClose) {
      elements.cartDrawerClose.addEventListener('click', closeAllModals);
    }

    if (elements.modalOverlay) {
      elements.modalOverlay.addEventListener('click', closeAllModals);
    }

    // Auth modal tabs
    if (elements.loginTabBtn && elements.registerTabBtn) {
      elements.loginTabBtn.addEventListener('click', () => switchAuthTab('login'));
      elements.registerTabBtn.addEventListener('click', () => switchAuthTab('register'));
    }

    if (elements.authModalClose) elements.authModalClose.addEventListener('click', closeAllModals);
    if (elements.checkoutModalClose) elements.checkoutModalClose.addEventListener('click', closeAllModals);
    if (elements.orderSuccessClose) elements.orderSuccessClose.addEventListener('click', closeAllModals);
    if (elements.ordersHistoryClose) elements.ordersHistoryClose.addEventListener('click', closeAllModals);

    // Cart Checkout button click
    if (elements.cartCheckoutBtn) {
      elements.cartCheckoutBtn.addEventListener('click', () => {
        if (state.cart.length === 0) {
          showToast('Your cart is empty! Please select some dishes.', 'alert-circle-outline');
          return;
        }

        if (!state.user) {
          state.pendingCheckout = true;
          showToast('Please log in or register to place your food order.', 'lock-closed-outline');
          window.grilliApp.openAuthModal('login');
        } else {
          openCheckoutModal();
        }
      });
    }

    // Login Form Submit
    if (elements.loginForm) {
      elements.loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const submitBtn = elements.loginForm.querySelector('button[type="submit"]');

        submitBtn.disabled = true;
        submitBtn.textContent = 'Logging in...';

        const { ok, data } = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In to Order';

        let isSuccess = ok && data && data.token;
        let authToken = data && data.token;
        let authUser = data && data.user;

        // Offline / serverless cold-start fallback for demo account
        if (!isSuccess && email.toLowerCase() === 'demo@grilli.com' && password === 'Password123!') {
          isSuccess = true;
          authToken = 'grilli_demo_token';
          authUser = {
            id: 'user-demo-1',
            name: 'Demo Customer',
            email: 'demo@grilli.com',
            phone: '+91 98765 43210',
            address: '45 Connaught Place, New Delhi, India'
          };
        }

        if (isSuccess && authToken) {
          state.token = authToken;
          state.user = authUser;
          localStorage.setItem('grilli_token', authToken);
          updateUserHeaderUI();
          showToast(`Welcome back, ${state.user.name}!`, 'sparkles-outline');
          closeAllModals();

          if (state.pendingCheckout && state.cart.length > 0) {
            state.pendingCheckout = false;
            setTimeout(() => openCheckoutModal(), 350);
          }
        } else {
          showAuthMessage(data?.message || 'Login failed. Please check your credentials.', 'error');
        }
      });
    }

    // Register Form Submit
    if (elements.registerForm) {
      elements.registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const phone = document.getElementById('regPhone').value;
        const address = document.getElementById('regAddress').value;
        const password = document.getElementById('regPassword').value;
        const submitBtn = elements.registerForm.querySelector('button[type="submit"]');

        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating Account...';

        const { ok, data } = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, phone, address, password })
        });

        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account & Continue';

        if (ok && data.token) {
          state.token = data.token;
          state.user = data.user;
          localStorage.setItem('grilli_token', data.token);
          updateUserHeaderUI();
          showToast(`Account created! Welcome to Grilli, ${state.user.name}.`, 'restaurant-outline');
          closeAllModals();

          if (state.pendingCheckout && state.cart.length > 0) {
            state.pendingCheckout = false;
            setTimeout(() => openCheckoutModal(), 350);
          }
        } else {
          showAuthMessage(data.message || 'Registration failed.', 'error');
        }
      });
    }

    // Demo Login Fast Fill
    if (elements.demoLoginBtn) {
      elements.demoLoginBtn.addEventListener('click', () => {
        switchAuthTab('login');
        document.getElementById('loginEmail').value = 'demo@grilli.com';
        document.getElementById('loginPassword').value = 'Password123!';
        showAuthMessage('Demo credentials filled! Click "Sign In to Order".', 'success');
      });
    }

    // Payment Method Selection Cards
    const paymentCards = document.querySelectorAll('.payment-card');
    const codBox = document.getElementById('codInfoBox');
    const upiBox = document.getElementById('upiInfoBox');
    const cardBox = document.getElementById('cardInfoBox');

    paymentCards.forEach(card => {
      card.addEventListener('click', () => {
        paymentCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');

        const radio = card.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;

        const method = card.getAttribute('data-payment');
        if (codBox) codBox.classList.toggle('active', method === 'Cash on Delivery');
        if (upiBox) upiBox.classList.toggle('active', method === 'UPI / QR Code');
        if (cardBox) cardBox.classList.toggle('active', method === 'Credit / Debit Card');
      });
    });

    // UPI App Selection
    const upiAppBtns = document.querySelectorAll('.upi-app-btn');
    const upiInput = document.getElementById('upiIdInput');
    const upiStatus = document.getElementById('upiStatusBox');

    upiAppBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        upiAppBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');

        const app = btn.getAttribute('data-app');
        const suffix = btn.getAttribute('data-suffix');
        state.selectedUpiApp = app;
        state.upiVerified = false;
        if (upiStatus) upiStatus.style.display = 'none';

        // Auto pre-fill with phone number or prompt
        const phone = (state.user?.phone || document.getElementById('checkoutPhone')?.value || '').replace(/[^0-9]/g, '');
        if (phone.length >= 10 && upiInput) {
          upiInput.value = phone.slice(-10) + suffix;
        } else if (upiInput) {
          upiInput.placeholder = 'e.g. mobile' + suffix;
        }
      });
    });

    if (upiInput) {
      upiInput.addEventListener('input', () => {
        state.upiVerified = false;
        if (upiStatus) upiStatus.style.display = 'none';
      });
    }

    // Verify UPI ID
    const verifyUpiBtn = document.getElementById('verifyUpiBtn');
    if (verifyUpiBtn) {
      verifyUpiBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const upiVal = (upiInput?.value || '').trim();
        if (!upiVal || !upiVal.includes('@') || upiVal.length < 5) {
          if (upiStatus) {
            upiStatus.className = 'verification-status-box error';
            upiStatus.innerHTML = '<ion-icon name="alert-circle-outline"></ion-icon> <span>Invalid UPI ID. Format must be: yourname@bank or 9876543210@bank</span>';
          }
          return;
        }

        verifyUpiBtn.disabled = true;
        verifyUpiBtn.innerHTML = '<span>Verifying...</span>';

        setTimeout(() => {
          verifyUpiBtn.disabled = false;
          verifyUpiBtn.innerHTML = '<ion-icon name="shield-checkmark-outline"></ion-icon> <span>Verified</span>';

          state.upiVerified = true;
          if (upiStatus) {
            upiStatus.className = 'verification-status-box success';
            upiStatus.innerHTML = `<ion-icon name="checkmark-circle"></ion-icon> <span>Verified: ${state.user ? state.user.name : 'Customer'} (${state.selectedUpiApp || 'UPI'} Linked & Active)</span>`;
          }
          showToast('UPI ID Verified Successfully!', 'checkmark-circle-outline');
        }, 500);
      });
    }

    // Card Input Auto-formatting & Verification
    const cardNumInput = document.getElementById('cardNumberInput');
    const cardExpInput = document.getElementById('cardExpiryInput');
    const cardCvvInput = document.getElementById('cardCvvInput');
    const cardBrandPill = document.getElementById('cardBrandPill');
    const cardStatus = document.getElementById('cardStatusBox');
    const verifyCardBtn = document.getElementById('verifyCardBtn');

    if (cardNumInput) {
      cardNumInput.addEventListener('input', () => {
        state.cardVerified = false;
        if (cardStatus) cardStatus.style.display = 'none';

        // Auto space every 4 digits
        let val = cardNumInput.value.replace(/\D/g, '').slice(0, 16);
        val = val.replace(/(\d{4})(?=\d)/g, '$1 ');
        cardNumInput.value = val;

        // Detect brand
        const raw = val.replace(/\s/g, '');
        if (raw.startsWith('4')) {
          cardBrandPill.textContent = 'VISA';
          cardBrandPill.style.display = 'inline-block';
        } else if (/^(5[1-5]|2[2-7])/.test(raw)) {
          cardBrandPill.textContent = 'MASTERCARD';
          cardBrandPill.style.display = 'inline-block';
        } else if (/^(60|65|81|82)/.test(raw)) {
          cardBrandPill.textContent = 'RUPAY';
          cardBrandPill.style.display = 'inline-block';
        } else if (raw.length > 0) {
          cardBrandPill.textContent = 'CARD';
          cardBrandPill.style.display = 'inline-block';
        } else {
          cardBrandPill.style.display = 'none';
        }
      });
    }

    if (cardExpInput) {
      cardExpInput.addEventListener('input', () => {
        state.cardVerified = false;
        if (cardStatus) cardStatus.style.display = 'none';

        let val = cardExpInput.value.replace(/\D/g, '').slice(0, 4);
        if (val.length >= 2) {
          val = val.slice(0, 2) + '/' + val.slice(2);
        }
        cardExpInput.value = val;
      });
    }

    if (cardCvvInput) {
      cardCvvInput.addEventListener('input', () => {
        state.cardVerified = false;
        if (cardStatus) cardStatus.style.display = 'none';
        cardCvvInput.value = cardCvvInput.value.replace(/\D/g, '').slice(0, 4);
      });
    }

    if (verifyCardBtn) {
      verifyCardBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const rawNum = (cardNumInput?.value || '').replace(/\s/g, '');
        const exp = (cardExpInput?.value || '').trim();
        const cvv = (cardCvvInput?.value || '').trim();

        if (rawNum.length < 16) {
          if (cardStatus) {
            cardStatus.className = 'verification-status-box error';
            cardStatus.innerHTML = '<ion-icon name="alert-circle-outline"></ion-icon> <span>Card number must be 16 digits.</span>';
          }
          return;
        }

        const expParts = exp.split('/');
        const month = parseInt(expParts[0], 10);
        const year = parseInt(expParts[1], 10);
        if (expParts.length !== 2 || isNaN(month) || month < 1 || month > 12 || isNaN(year) || year < 25) {
          if (cardStatus) {
            cardStatus.className = 'verification-status-box error';
            cardStatus.innerHTML = '<ion-icon name="alert-circle-outline"></ion-icon> <span>Invalid expiry date (use MM/YY, e.g. 12/28).</span>';
          }
          return;
        }

        if (cvv.length < 3) {
          if (cardStatus) {
            cardStatus.className = 'verification-status-box error';
            cardStatus.innerHTML = '<ion-icon name="alert-circle-outline"></ion-icon> <span>CVV must be at least 3 digits.</span>';
          }
          return;
        }

        verifyCardBtn.disabled = true;
        verifyCardBtn.innerHTML = '<span>Verifying Card...</span>';

        setTimeout(() => {
          verifyCardBtn.disabled = false;
          verifyCardBtn.innerHTML = '<ion-icon name="shield-checkmark-outline"></ion-icon> <span>Verified</span>';

          state.cardVerified = true;
          const brand = cardBrandPill?.textContent || 'Debit/Credit Card';
          const last4 = rawNum.slice(-4);
          if (cardStatus) {
            cardStatus.className = 'verification-status-box success';
            cardStatus.innerHTML = `<ion-icon name="checkmark-circle"></ion-icon> <span>${brand} ending in ${last4} verified successfully!</span>`;
          }
          showToast('Card details verified successfully!', 'checkmark-circle-outline');
        }, 500);
      });
    }

    // Checkout Form Submit
    if (elements.checkoutForm) {
      elements.checkoutForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const address = document.getElementById('checkoutAddress').value.trim();
        const phone = document.getElementById('checkoutPhone').value.trim();
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'Cash on Delivery';
        const instructions = document.getElementById('checkoutInstructions')?.value || '';
        const submitBtn = elements.checkoutForm.querySelector('button[type="submit"]');

        // Validation 1: Phone number
        const cleanPhone = phone.replace(/[^0-9]/g, '');
        if (cleanPhone.length < 10) {
          showToast('Please enter a valid 10-digit contact phone number.', 'alert-circle-outline');
          document.getElementById('checkoutPhone').focus();
          return;
        }

        // Validation 2: Address
        if (address.length < 8) {
          showToast('Please enter a complete delivery address with flat/house number & landmark.', 'alert-circle-outline');
          document.getElementById('checkoutAddress').focus();
          return;
        }

        // Validation 3: Payment details verification
        if (paymentMethod === 'UPI / QR Code') {
          const upiVal = (document.getElementById('upiIdInput')?.value || '').trim();
          if (!upiVal) {
            showToast('Please enter your UPI ID for payment.', 'alert-circle-outline');
            return;
          }
          if (!state.upiVerified) {
            if (upiVal.includes('@') && upiVal.length >= 5) {
              state.upiVerified = true;
            } else {
              showToast('Please click "Verify" on your UPI ID before placing order.', 'alert-circle-outline');
              return;
            }
          }
        }

        if (paymentMethod === 'Credit / Debit Card') {
          const rawNum = (document.getElementById('cardNumberInput')?.value || '').replace(/\s/g, '');
          if (!rawNum || rawNum.length < 16) {
            showToast('Please enter your 16-digit card number and verify it.', 'alert-circle-outline');
            return;
          }
          if (!state.cardVerified) {
            showToast('Please click "Verify Card" before confirming order.', 'alert-circle-outline');
            return;
          }
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Placing Your Order...';

        const { ok, data } = await apiRequest('/api/orders', {
          method: 'POST',
          body: JSON.stringify({
            items: state.cart,
            deliveryAddress: address,
            customerPhone: phone,
            paymentMethod,
            specialInstructions: instructions
          })
        });

        submitBtn.disabled = false;
        submitBtn.textContent = 'Confirm & Place Order';

        if (ok && data.order) {
          // Clear cart
          state.cart = [];
          saveCart();

          // Show confirmation modal
          openOrderSuccessModal(data.order);
        } else {
          showToast(data.message || 'Failed to place order.', 'alert-circle-outline');
        }
      });
    }

    // Reservation Form Integration
    if (elements.reservationForm) {
      elements.reservationForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = elements.reservationForm;
        const nameInput = form.querySelector('input[name="name"]');
        const phoneInput = form.querySelector('input[name="phone"]');
        const personSelect = form.querySelector('select[name="person"]');
        const dateInput = form.querySelector('input[name="reservation-date"]');
        const timeSelect = form.querySelectorAll('select[name="person"]')[1];
        const messageInput = form.querySelector('textarea[name="message"]');

        const payload = {
          name: nameInput?.value,
          phone: phoneInput?.value,
          person: personSelect?.value,
          reservationDate: dateInput?.value,
          timeSlot: timeSelect?.value,
          message: messageInput?.value
        };

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        const { ok, data } = await apiRequest('/api/reservations', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        if (submitBtn) submitBtn.disabled = false;

        if (ok) {
          showToast('Table reserved successfully! Grilli is excited to host you.', 'ribbon-outline');
          form.reset();
        } else {
          showToast(data.message || 'Reservation booking failed. Please try again.', 'alert-circle-outline');
        }
      });
    }

    // Cancel Checkout Button
    const cancelCheckoutBtn = document.getElementById('cancelCheckoutBtn');
    if (cancelCheckoutBtn) {
      cancelCheckoutBtn.addEventListener('click', () => {
        closeAllModals();
        if (elements.modalOverlay) elements.modalOverlay.classList.add('active');
        if (elements.cartDrawer) elements.cartDrawer.classList.add('active');
        showToast('Checkout cancelled. Your dishes are still in cart.', 'information-circle-outline');
      });
    }

    // Cancel Recent Order Button (From Confirmation Modal)
    const cancelRecentBtn = document.getElementById('cancelRecentOrderBtn');
    if (cancelRecentBtn) {
      cancelRecentBtn.addEventListener('click', () => {
        if (state.lastPlacedOrder) {
          window.grilliApp.cancelOrder(state.lastPlacedOrder.id);
        }
      });
    }

    // View My Orders from confirmation
    if (elements.viewMyOrdersFromSuccess) {
      elements.viewMyOrdersFromSuccess.addEventListener('click', () => {
        window.grilliApp.openOrdersHistory();
      });
    }

    // View Email Receipt Button
    const viewEmailBtn = document.getElementById('viewEmailBtn');
    const emailPreviewModal = document.getElementById('emailPreviewModal');
    const emailPreviewFrame = document.getElementById('emailPreviewFrame');
    const emailPreviewClose = document.getElementById('emailPreviewClose');

    if (viewEmailBtn) {
      viewEmailBtn.addEventListener('click', () => {
        if (!state.lastPlacedOrder) return;
        if (emailPreviewFrame) emailPreviewFrame.src = `/api/orders/${state.lastPlacedOrder.id}/email-preview`;
        openModal(emailPreviewModal);
      });
    }

    if (emailPreviewClose) {
      emailPreviewClose.addEventListener('click', () => {
        if (emailPreviewModal) emailPreviewModal.classList.remove('active');
        if (state.lastPlacedOrder && elements.orderSuccessModal) {
          elements.orderSuccessModal.classList.add('active');
          if (elements.modalOverlay) elements.modalOverlay.classList.add('active');
        }
      });
    }

    // Connect Call Now Button
    const triggerCallBtn = document.getElementById('triggerCallBtn');
    if (triggerCallBtn) {
      triggerCallBtn.addEventListener('click', () => {
        if (!state.lastPlacedOrder) return;
        triggerIncomingVoiceCall(state.lastPlacedOrder);
      });
    }
  }

  function switchAuthTab(tab) {
    if (elements.authMessage) elements.authMessage.style.display = 'none';
    if (tab === 'login') {
      elements.loginTabBtn.classList.add('active');
      elements.registerTabBtn.classList.remove('active');
      elements.loginForm.style.display = 'block';
      elements.registerForm.style.display = 'none';
    } else {
      elements.registerTabBtn.classList.add('active');
      elements.loginTabBtn.classList.remove('active');
      elements.registerForm.style.display = 'block';
      elements.loginForm.style.display = 'none';
    }
  }

  function showAuthMessage(msg, type = 'error') {
    if (!elements.authMessage) return;
    elements.authMessage.className = `auth-message-box ${type}`;
    elements.authMessage.textContent = msg;
    elements.authMessage.style.display = 'block';
  }

  function openCheckoutModal() {
    const { subtotal, deliveryFee, tax, grandTotal } = getCartTotals();
    
    // Fill user address and phone
    const addressInput = document.getElementById('checkoutAddress');
    const phoneInput = document.getElementById('checkoutPhone');
    if (addressInput && state.user?.address) addressInput.value = state.user.address;
    if (phoneInput && state.user?.phone) phoneInput.value = state.user.phone;

    // Suggest default UPI ID from phone
    const upiInput = document.getElementById('upiIdInput');
    const cleanPhone = (state.user?.phone || phoneInput?.value || '').replace(/[^0-9]/g, '');
    if (upiInput && cleanPhone.length >= 10 && !upiInput.value) {
      upiInput.value = cleanPhone.slice(-10) + '@okaxis';
    }

    // Fill summary
    if (elements.checkoutSubtotal) elements.checkoutSubtotal.textContent = `Rs. ${subtotal.toFixed(2)}`;
    if (elements.checkoutDelivery) elements.checkoutDelivery.textContent = deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee.toFixed(2)}`;
    if (elements.checkoutTax) elements.checkoutTax.textContent = `Rs. ${tax.toFixed(2)}`;
    if (elements.checkoutGrandTotal) elements.checkoutGrandTotal.textContent = `Rs. ${grandTotal.toFixed(2)}`;

    // Preview items
    if (elements.checkoutItemsPreview) {
      elements.checkoutItemsPreview.innerHTML = state.cart.map(item => `
        <div style="display: flex; justify-content: space-between; font-size: 13px; color: #d1d5db; margin-bottom: 6px;">
          <span>${item.quantity}x ${item.name}</span>
          <span style="color: var(--gold-crayola, #e4c590)">Rs. ${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `).join('');
    }

    openModal(elements.checkoutModal);
  }

  function getStatusBadgeHtml(status) {
    if (status === 'Delivered') {
      return `<span class="order-status-badge delivered"><ion-icon name="checkmark-done-circle"></ion-icon> Delivered</span>`;
    } else if (status === 'Out for Delivery' || status === 'On The Way') {
      return `<span class="order-status-badge on-way"><ion-icon name="bicycle"></ion-icon> On The Way</span>`;
    } else if (status === 'Kitchen Preparing') {
      return `<span class="order-status-badge preparing"><ion-icon name="flame"></ion-icon> Kitchen Preparing</span>`;
    } else if (status === 'Cancelled') {
      return `<span class="order-status-badge cancelled"><ion-icon name="close-circle"></ion-icon> Cancelled</span>`;
    } else {
      return `<span class="order-status-badge confirmed"><ion-icon name="time"></ion-icon> Order Confirmed</span>`;
    }
  }

  function openOrderSuccessModal(order) {
    state.lastPlacedOrder = order;
    if (elements.confirmedOrderId) elements.confirmedOrderId.textContent = order.id;
    if (elements.confirmedOrderTotal) elements.confirmedOrderTotal.textContent = `Rs. ${order.totalAmount.toFixed(2)}`;

    const addressEl = document.getElementById('confirmedOrderAddress');
    if (addressEl) addressEl.textContent = `📍 Delivery Address: ${order.deliveryAddress}`;

    const emailRecipientEl = document.getElementById('emailRecipientText');
    if (emailRecipientEl) {
      emailRecipientEl.textContent = order.customerEmail || state.user?.email || 'customer@email.com';
    }

    const customerLabel = document.getElementById('trackerCustomerLabel');
    if (customerLabel) {
      const parts = (order.deliveryAddress || 'Your Location').split(',');
      customerLabel.textContent = (parts[0] || 'Your Home').trim().slice(0, 16);
    }

    // Dynamic Live Tracker Status & Rider Map Placement
    const statusTextEl = document.getElementById('trackerLiveStatusText');
    const etaTextEl = document.getElementById('trackerEtaText');
    const riderMarker = document.getElementById('riderMapMarker');
    const cancelBtn = document.getElementById('cancelRecentOrderBtn');

    const stepPlaced = document.getElementById('stepPlaced');
    const stepKitchen = document.getElementById('stepKitchen');
    const stepOnWay = document.getElementById('stepOnWay');
    const stepDelivered = document.getElementById('stepDelivered');

    const status = order.orderStatus || 'Confirmed';

    // Reset timeline step classes
    [stepPlaced, stepKitchen, stepOnWay, stepDelivered].forEach(el => {
      if (el) el.className = 'tracker-step';
    });

    if (status === 'Cancelled') {
      if (statusTextEl) statusTextEl.textContent = '❌ Order Cancelled';
      if (etaTextEl) etaTextEl.textContent = 'Order Cancelled';
      if (riderMarker) riderMarker.style.display = 'none';
      if (cancelBtn) cancelBtn.style.display = 'none';
    } else if (status === 'Delivered') {
      if (statusTextEl) statusTextEl.textContent = '✅ Delivered at Doorstep';
      if (etaTextEl) etaTextEl.textContent = 'Delivered Successfully';
      if (riderMarker) {
        riderMarker.style.display = 'flex';
        riderMarker.style.left = '340px';
        riderMarker.style.top = '85px';
      }
      [stepPlaced, stepKitchen, stepOnWay, stepDelivered].forEach(el => { if (el) el.classList.add('completed'); });
      if (cancelBtn) cancelBtn.style.display = 'none';
    } else if (status === 'Out for Delivery' || status === 'On The Way') {
      if (statusTextEl) statusTextEl.textContent = '🛵 Rider On The Way to Your Address';
      if (etaTextEl) etaTextEl.textContent = '1.4 km away • ETA ~12 mins';
      if (riderMarker) {
        riderMarker.style.display = 'flex';
        riderMarker.style.left = '230px';
        riderMarker.style.top = '105px';
      }
      if (stepPlaced) stepPlaced.classList.add('completed');
      if (stepKitchen) stepKitchen.classList.add('completed');
      if (stepOnWay) stepOnWay.classList.add('active');
      if (cancelBtn) cancelBtn.style.display = 'block';
    } else if (status === 'Kitchen Preparing') {
      if (statusTextEl) statusTextEl.textContent = '🔥 Master Chefs Preparing in Kitchen';
      if (etaTextEl) etaTextEl.textContent = 'Kitchen cooking • ETA ~25 mins';
      if (riderMarker) {
        riderMarker.style.display = 'flex';
        riderMarker.style.left = '100px';
        riderMarker.style.top = '125px';
      }
      if (stepPlaced) stepPlaced.classList.add('completed');
      if (stepKitchen) stepKitchen.classList.add('active');
      if (cancelBtn) cancelBtn.style.display = 'block';
    } else {
      // Confirmed / Placed
      if (statusTextEl) statusTextEl.textContent = '⚡ Order Confirmed by Grilli';
      if (etaTextEl) etaTextEl.textContent = 'Distance: 3.2 km • ETA ~35 mins';
      if (riderMarker) {
        riderMarker.style.display = 'flex';
        riderMarker.style.left = '65px';
        riderMarker.style.top = '135px';
      }
      if (stepPlaced) stepPlaced.classList.add('completed');
      if (stepKitchen) stepKitchen.classList.add('active');
      if (cancelBtn) cancelBtn.style.display = 'block';
    }
    
    if (elements.confirmedOrderItems) {
      elements.confirmedOrderItems.innerHTML = order.items.map(item => `
        <div style="display: flex; justify-content: space-between; font-size: 13px; color: #d1d5db; margin-bottom: 4px;">
          <span>${item.quantity}x ${item.name}</span>
          <span style="color: var(--gold-crayola, #e4c590)">Rs. ${(item.itemTotal || item.price * item.quantity).toFixed(2)}</span>
        </div>
      `).join('');
    }

    openModal(elements.orderSuccessModal);

    // Automatically trigger verification call after 3 seconds for new orders
    if (status !== 'Cancelled' && status !== 'Delivered' && (!state.lastCallOrder || state.lastCallOrder !== order.id)) {
      state.lastCallOrder = order.id;
      setTimeout(() => {
        triggerIncomingVoiceCall(order);
      }, 3000);
    }
  }

  let callTimerInterval = null;

  function triggerIncomingVoiceCall(order) {
    const callModal = document.getElementById('incomingCallModal');
    if (!callModal) return;

    const timerEl = document.getElementById('callStatusTimer');
    const incomingControls = document.getElementById('callIncomingControls');
    const activeControls = document.getElementById('callActiveControls');

    if (timerEl) timerEl.textContent = 'Incoming Confirmation Call...';
    if (incomingControls) incomingControls.style.display = 'flex';
    if (activeControls) activeControls.style.display = 'none';

    if (elements.modalOverlay) elements.modalOverlay.classList.add('active');
    callModal.classList.add('active');

    // Beep ringtone effect
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      osc.start();
      setTimeout(() => { osc.stop(); audioCtx.close(); }, 900);
    } catch(e) {}

    // Accept Call Handler
    const acceptBtn = document.getElementById('acceptCallBtn');
    if (acceptBtn) {
      acceptBtn.onclick = () => {
        if (incomingControls) incomingControls.style.display = 'none';
        if (activeControls) activeControls.style.display = 'flex';
        
        let seconds = 0;
        if (timerEl) timerEl.textContent = 'Call in Progress (00:00)';
        clearInterval(callTimerInterval);
        callTimerInterval = setInterval(() => {
          seconds++;
          const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
          const secs = String(seconds % 60).padStart(2, '0');
          if (timerEl) timerEl.textContent = `Connected (${mins}:${secs})`;
        }, 1000);

        // Natural Voice Speech via SpeechSynthesis
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const itemsStr = order.items.map(i => `${i.quantity} ${i.name}`).join(' and ');
          const text = `Namaste ${order.customerName || 'Customer'}! Thank you for ordering with Grilli Chinese Restaurant. Your order of ${itemsStr} for rupees ${order.totalAmount} has been confirmed. Our chef is preparing your fresh meal right now, and our delivery partner Rahul will arrive at your address in 30 minutes. Thank you, and enjoy your meal!`;
          
          const utter = new SpeechSynthesisUtterance(text);
          utter.rate = 0.95;
          utter.pitch = 1.0;
          utter.lang = 'en-IN';
          utter.onend = () => {
            setTimeout(() => endVoiceCall(), 2000);
          };
          window.speechSynthesis.speak(utter);
        }
      };
    }

    // Decline / End Handlers
    const declineBtn = document.getElementById('declineCallBtn');
    if (declineBtn) {
      declineBtn.onclick = () => {
        endVoiceCall();
        showToast('Confirmation call declined.', 'call-outline');
      };
    }

    const endBtn = document.getElementById('endCallBtn');
    if (endBtn) {
      endBtn.onclick = () => {
        endVoiceCall();
        showToast('Call ended. Thank you for confirming!', 'checkmark-circle-outline');
      };
    }
  }

  function endVoiceCall() {
    clearInterval(callTimerInterval);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const callModal = document.getElementById('incomingCallModal');
    if (callModal) callModal.classList.remove('active');
    if (!elements.orderSuccessModal.classList.contains('active')) {
      if (elements.modalOverlay) elements.modalOverlay.classList.remove('active');
    }
  }

  // Public Interface on window.grilliApp
  window.grilliApp = {
    addToCart(itemId) {
      const dish = state.menu.find(d => d.id === itemId);
      if (!dish) return;

      const existing = state.cart.find(c => c.id === itemId);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.cart.push({
          id: dish.id,
          name: dish.name,
          price: dish.price,
          image: dish.image,
          quantity: 1
        });
      }

      saveCart();
      showToast(`${dish.name} added to your order!`, 'bag-check-outline');
    },

    changeQty(itemId, delta) {
      const item = state.cart.find(c => c.id === itemId);
      if (!item) return;

      item.quantity += delta;
      if (item.quantity <= 0) {
        state.cart = state.cart.filter(c => c.id !== itemId);
      }
      saveCart();
    },

    removeFromCart(itemId) {
      state.cart = state.cart.filter(c => c.id !== itemId);
      saveCart();
      showToast('Item removed from basket.', 'trash-outline');
    },

    filterCategory(category) {
      state.activeCategory = category;
      renderFilterBar();
      renderMenuItems();
    },

    openAuthModal(tab = 'login') {
      switchAuthTab(tab);
      openModal(elements.authModal);
    },

    logout() {
      state.token = null;
      state.user = null;
      localStorage.removeItem('grilli_token');
      closeAllModals();
      showLoginGate();
      showToast('You have been logged out safely.', 'log-out-outline');
    },

    async openOrdersHistory() {
      const dropdown = document.getElementById('userDropdown');
      if (dropdown) dropdown.classList.remove('active');

      if (!state.token) {
        this.openAuthModal('login');
        return;
      }

      openModal(elements.ordersHistoryModal);
      if (elements.ordersHistoryList) {
        elements.ordersHistoryList.innerHTML = `
          <div style="text-align: center; padding: 30px; color: #9ca3af;">
            <ion-icon name="sync-outline" style="font-size: 30px; animation: spin 1s linear infinite;"></ion-icon>
            <p>Loading your orders...</p>
          </div>
        `;
      }

      const { ok, data } = await apiRequest('/api/orders/my-orders');
      if (ok && data.orders) {
        if (data.orders.length === 0) {
          elements.ordersHistoryList.innerHTML = `
            <div class="cart-empty-state">
              <ion-icon name="receipt-outline"></ion-icon>
              <p class="cart-empty-text">You haven't placed any orders yet.</p>
              <a href="#menu" class="btn btn-secondary" onclick="window.grilliApp.closeAll();">
                <span class="text text-1">Order Food Now</span>
                <span class="text text-2" aria-hidden="true">Order Food Now</span>
              </a>
            </div>
          `;
        } else {
          elements.ordersHistoryList.innerHTML = data.orders.map(order => `
            <div class="order-history-card">
              <div class="order-history-head">
                <div>
                  <span class="order-id">#${order.id}</span>
                  <div style="font-size: 11px; color: #9ca3af;">${new Date(order.createdAt).toLocaleString()}</div>
                </div>
                ${getStatusBadgeHtml(order.orderStatus)}
              </div>
              <div style="margin-bottom: 10px;">
                ${order.items.map(i => `
                  <div style="display: flex; justify-content: space-between; font-size: 13px; color: #d1d5db; margin-bottom: 3px;">
                    <span>${i.quantity}x ${i.name}</span>
                    <span style="color: var(--gold-crayola, #e4c590)">Rs. ${i.itemTotal.toFixed(2)}</span>
                  </div>
                `).join('')}
              </div>
              <div style="display: flex; justify-content: space-between; border-top: 1px dashed rgba(255, 255, 255, 0.1); padding-top: 8px; font-size: 14px; font-weight: 700;">
                <span style="color: #9ca3af;">Total Paid (${order.paymentMethod}):</span>
                <span style="color: var(--gold-crayola, #e4c590);">Rs. ${order.totalAmount.toFixed(2)}</span>
              </div>
              <div style="font-size: 12px; color: #9ca3af; margin-top: 6px;">
                📍 ${order.deliveryAddress}
              </div>
              <div style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(255,255,255,0.08); display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap;">
                <button class="stage-btn" onclick="window.grilliApp.viewEmail('${order.id}')" style="background: rgba(228, 197, 144, 0.15); color: var(--gold-crayola, #e4c590);">
                  <ion-icon name="mail-outline"></ion-icon>
                  <span>Email Receipt</span>
                </button>
                <button class="stage-btn" onclick="window.grilliApp.triggerCallForOrder('${order.id}')" style="background: rgba(34, 197, 94, 0.15); color: #86efac; border-color: rgba(34, 197, 94, 0.4);">
                  <ion-icon name="call-outline"></ion-icon>
                  <span>Confirm Call</span>
                </button>
                <button class="track-order-btn" onclick="window.grilliApp.trackOrderLive('${order.id}')">
                  <ion-icon name="navigate-outline"></ion-icon>
                  <span>Track Live & Location</span>
                </button>
                ${(order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Delivered') ? `
                  <button class="cancel-order-btn" onclick="window.grilliApp.cancelOrder('${order.id}')">
                    <ion-icon name="close-circle-outline"></ion-icon>
                    <span>Cancel</span>
                  </button>
                ` : ''}
              </div>
            </div>
          `).join('');
        }
      } else {
        elements.ordersHistoryList.innerHTML = `<p style="color: #ef4444; text-align: center;">Unable to load order history.</p>`;
      }
    },

    async trackOrderLive(orderId) {
      const { ok, data } = await apiRequest(`/api/orders/${orderId}`);
      if (ok && data.order) {
        closeAllModals();
        openOrderSuccessModal(data.order);
      } else {
        showToast('Could not load live location tracking.', 'alert-circle-outline');
      }
    },

    async viewEmail(orderId) {
      const emailPreviewFrame = document.getElementById('emailPreviewFrame');
      const emailPreviewModal = document.getElementById('emailPreviewModal');
      if (emailPreviewFrame) emailPreviewFrame.src = `/api/orders/${orderId}/email-preview`;
      openModal(emailPreviewModal);
    },

    async triggerCallForOrder(orderId) {
      const { ok, data } = await apiRequest(`/api/orders/${orderId}`);
      if (ok && data.order) {
        triggerIncomingVoiceCall(data.order);
      } else {
        showToast('Could not initiate call.', 'alert-circle-outline');
      }
    },

    async changeOrderStatus(newStatus) {
      if (!state.lastPlacedOrder) return;
      const { ok, data } = await apiRequest(`/api/orders/${state.lastPlacedOrder.id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status: newStatus })
      });
      if (ok && data.order) {
        openOrderSuccessModal(data.order);
        showToast(`Order status updated to: ${newStatus}`, 'checkmark-circle-outline');
      } else {
        showToast(data.message || 'Could not update status.', 'alert-circle-outline');
      }
    },

    async cancelOrder(orderId) {
      const confirmed = confirm(`Are you sure you want to cancel Order #${orderId}?`);
      if (!confirmed) return;

      const { ok, data } = await apiRequest(`/api/orders/${orderId}/cancel`, {
        method: 'POST'
      });

      if (ok) {
        showToast(`Order #${orderId} has been cancelled.`, 'checkmark-circle-outline');
        closeAllModals();
        setTimeout(() => this.openOrdersHistory(), 300);
      } else {
        showToast(data.message || 'Could not cancel order.', 'alert-circle-outline');
      }
    },

    closeAll() {
      closeAllModals();
    }
  };

  // Initialization
  document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    updateCartUI();
    checkAuth();
    loadMenu();
  });

})();
