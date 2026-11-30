const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Support serverless environments (Vercel, AWS Lambda) where root directory is read-only
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = isServerless ? path.join('/tmp', 'grilli_data') : path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'grilli_db.json');

// Initial seed menu
const defaultMenuItems = [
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
    name: "Crispy Fried Wontons",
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

class Database {
  constructor() {
    this.init();
  }

  init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
    } catch (e) {
      console.warn("Could not create DATA_DIR:", e.message);
    }

    // In serverless mode (Vercel), copy existing database file from repo if present
    const repoDbFile = path.join(__dirname, '..', 'data', 'grilli_db.json');
    if (isServerless && !fs.existsSync(DB_FILE) && fs.existsSync(repoDbFile)) {
      try {
        fs.copyFileSync(repoDbFile, DB_FILE);
      } catch (err) {
        console.warn("Could not copy seed DB file to /tmp, will initialize freshly:", err.message);
      }
    }

    if (!fs.existsSync(DB_FILE)) {
      const demoHashedPassword = bcrypt.hashSync("Password123!", 10);
      const initialData = {
        users: [
          {
            id: "user-demo-1",
            name: "Demo Customer",
            email: "demo@grilli.com",
            phone: "+91 98765 43210",
            address: "45 Connaught Place, New Delhi, India",
            password: demoHashedPassword,
            createdAt: new Date().toISOString()
          }
        ],
        menu: defaultMenuItems,
        orders: [],
        reservations: []
      };
      this.save(initialData);
    }
  }

  load() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        this.init();
      }
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error("Database read error, reinitializing:", err);
      this.init();
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    }
  }

  save(data) {
    try {
      const tempPath = DB_FILE + '.tmp';
      fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
      fs.renameSync(tempPath, DB_FILE);
    } catch (err) {
      console.error("Database write error:", err);
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    }
  }

  // --- User Operations ---
  findUserByEmail(email) {
    const db = this.load();
    return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    const db = this.load();
    return db.users.find(u => u.id === id);
  }

  createUser(userData) {
    const db = this.load();
    const newUser = {
      id: "user-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6),
      name: userData.name,
      email: userData.email.toLowerCase().trim(),
      phone: userData.phone || "",
      address: userData.address || "",
      password: userData.password,
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    this.save(db);
    return newUser;
  }

  updateUser(id, updates) {
    const db = this.load();
    const index = db.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    // Disallow modifying id, email, password directly through this helper
    delete updates.id;
    delete updates.email;
    delete updates.password;

    db.users[index] = { ...db.users[index], ...updates, updatedAt: new Date().toISOString() };
    this.save(db);
    return db.users[index];
  }

  // --- Menu Operations ---
  getMenu(category) {
    const db = this.load();
    if (!category || category === 'All') {
      return db.menu;
    }
    return db.menu.filter(m => m.category.toLowerCase() === category.toLowerCase());
  }

  getMenuItemById(id) {
    const db = this.load();
    return db.menu.find(m => m.id === id);
  }

  // --- Order Operations ---
  createOrder(orderData) {
    const db = this.load();
    const orderId = "ORD-" + Date.now().toString().slice(-6) + Math.floor(10 + Math.random() * 90);
    const newOrder = {
      id: orderId,
      userId: orderData.userId,
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone,
      deliveryAddress: orderData.deliveryAddress,
      items: orderData.items,
      subtotal: orderData.subtotal,
      tax: orderData.tax,
      deliveryFee: orderData.deliveryFee,
      totalAmount: orderData.totalAmount,
      paymentMethod: orderData.paymentMethod || "Cash on Delivery",
      paymentStatus: orderData.paymentStatus || "Pending",
      orderStatus: "Confirmed",
      specialInstructions: orderData.specialInstructions || "",
      createdAt: new Date().toISOString(),
      estimatedDeliveryMinutes: 35
    };
    db.orders.unshift(newOrder);
    this.save(db);
    return newOrder;
  }

  getUserOrders(userId) {
    const db = this.load();
    return db.orders.filter(o => o.userId === userId);
  }

  getOrderById(id) {
    const db = this.load();
    return db.orders.find(o => o.id === id);
  }

  cancelOrder(orderId, userId) {
    const db = this.load();
    const order = db.orders.find(o => o.id === orderId && o.userId === userId);
    if (!order) return { success: false, message: 'Order not found or unauthorized.' };
    if (order.orderStatus === 'Cancelled') {
      return { success: false, message: 'Order is already cancelled.' };
    }
    if (order.orderStatus === 'Delivered') {
      return { success: false, message: 'Delivered orders cannot be cancelled.' };
    }
    order.orderStatus = 'Cancelled';
    order.cancelledAt = new Date().toISOString();
    this.save(db);
    return { success: true, order };
  }

  updateOrderStatus(orderId, newStatus) {
    const db = this.load();
    const order = db.orders.find(o => o.id === orderId);
    if (!order) return null;
    order.orderStatus = newStatus;
    order.manualStatus = newStatus;
    order.updatedAt = new Date().toISOString();
    this.save(db);
    return order;
  }

  // --- Reservation Operations ---
  createReservation(reservationData) {
    const db = this.load();
    const resId = "RES-" + Date.now().toString().slice(-6);
    const newReservation = {
      id: resId,
      userId: reservationData.userId || null,
      name: reservationData.name,
      phone: reservationData.phone,
      personCount: reservationData.personCount,
      reservationDate: reservationData.reservationDate,
      timeSlot: reservationData.timeSlot,
      message: reservationData.message || "",
      status: "Confirmed",
      createdAt: new Date().toISOString()
    };
    db.reservations.unshift(newReservation);
    this.save(db);
    return newReservation;
  }

  getUserReservations(userId) {
    const db = this.load();
    return db.reservations.filter(r => r.userId === userId);
  }
}

module.exports = new Database();
