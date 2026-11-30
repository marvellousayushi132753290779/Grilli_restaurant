# Grilli Restaurant - Full-Stack Food Ordering & Table Reservation System

<div align="center">

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![JWT](https://img.shields.io/badge/Auth-JWT%20%26%20Bcrypt-FF5722?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Vercel](https://img.shields.io/badge/Deployment-Vercel%20Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

<br/>

**Grilli** is a luxury, full-stack Chinese restaurant web application offering an entry authentication portal, dynamic menu exploration, an interactive shopping cart, secure checkout with multi-payment verification (COD, UPI, Card), real-time order tracking with animated delivery routes, automated HTML email dispatch, voice confirmation, and online table reservations.

[View Architecture](#key-features--architecture) • [Quick Start](#getting-started-locally) • [API Documentation](#api-endpoints) • [Vercel Deployment](#deployment-guide)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features & Architecture](#key-features--architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started Locally](#getting-started-locally)
- [Demo Credentials](#demo-credentials)
- [API Endpoints](#api-endpoints)
- [Deployment Guide (Vercel, Render, VPS)](#deployment-guide)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

Grilli combines fine-dining aesthetics with modern e-commerce capabilities. Customers enter through a dedicated authentication gate, browse authentic Chinese dishes, add customized items to their cart, and place orders with real-time validation. The system features end-to-end order lifecycle tracking, simulated delivery partner routing, automated voice confirmations, and instant email receipts.

---

## Key Features & Architecture

### 1. Authentication & Security Gate
- **Entry Auth Gate**: The full website and menu remain protected until the user signs in or registers.
- **Stateless JWT Sessions**: Generates secure JSON Web Tokens stored client-side in `localStorage`.
- **Password Encryption**: All customer passwords are encrypted using `bcryptjs` (salt rounds: 10).
- **Fast Testing**: Includes a 1-click **⚡ Demo Login** button prefilling valid test credentials.

### 2. Dynamic Menu & Shopping Cart
- **Category Filtering**: Real-time filtering across categories (*Noodles*, *Rice*, *Main Course*, *Starters*, *Soups*, *Beverages*, *Chef's Special*).
- **Interactive Cart Drawer**: Real-time quantity adjustments, dish removal, and pricing calculations.
- **Automated Pricing Logic**: Subtotal calculation, 5% GST, and free delivery thresholds (orders $\ge$ ₹500 get free shipping; ₹40 standard otherwise).

### 3. Multi-Payment Checkout with Real-Time Verification
- **Cash on Delivery (COD)**: Doorstep cash or QR scan options.
- **UPI Apps (Google Pay, PhonePe, Paytm, BHIM)**:
  - Interactive app selector tiles with brand styling.
  - Automatic VPA handle suggestions (`@okaxis`, `@ybl`, `@paytm`, `@upi`).
  - Live **Verify UPI ID** button with status badges.
- **Credit / Debit Card**:
  - Live 4-digit auto-spacing format (`4XXX XXXX XXXX XXXX`).
  - Real-time card scheme recognition (**VISA**, **MasterCard**, **RuPay**).
  - Expiry date (`MM/YY`) and CVV input verification with format checks.

### 4. Live Order Tracking & Location Map
- **Stage Progression**:
  - `⚡ Order Confirmed` $\rightarrow$ `🔥 Kitchen Preparing` $\rightarrow$ `🛵 On The Way` $\rightarrow$ `✅ Delivered`
- **Simulated Delivery Route Map**:
  - Restaurant pin (*Grilli Kitchen, Connaught Place*).
  - Animated live rider marker (*Rahul Sharma - 🛵 Hero Splendor*).
  - Customer doorstep destination pin with address label.
  - Live distance & ETA badges (e.g. `1.8 km away • ETA ~18 mins`).
- **Interactive Stage Tester**: Test and trigger status shifts directly in the UI.

### 5. Email Dispatch & Voice Call Confirmation
- **Nodemailer Service**: Formatted HTML receipts dispatched to the customer's registered email address upon checkout.
- **In-App Receipt Viewer**: Users can inspect the exact HTML email receipt sent to their inbox.
- **Interactive Voice Call**: Automated verification call modal powered by the Web Speech API (`en-IN`) reciting order items, total amount, and delivery estimates.

### 6. Order Cancellation & Table Booking
- **1-Click Cancellation**: Placed and active orders can be cancelled with one click from both the confirmation screen and "My Orders" history.
- **Online Table Reservation**: Integrated reservation form storing party size, date, and preferred dining time slot.

---

## Tech Stack

| Domain | Technologies Used |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (Custom Dark Luxury Theme), ES6+ Vanilla JavaScript |
| **Icons & Fonts** | [Ionicons](https://ionic.io/ionicons), Google Fonts (*Forum*, *DM Sans*) |
| **Backend** | [Node.js](https://nodejs.org/), [Express.js 5](https://expressjs.com/) |
| **Authentication** | [JSON Web Tokens (JWT)](https://jwt.io/), [bcryptjs](https://www.npmjs.com/package/bcryptjs) |
| **Mailing Service** | [Nodemailer](https://nodemailer.com/) (Ethereal / Gmail / Custom SMTP) |
| **Voice Synthesis** | Web Speech API (`SpeechSynthesis`) |
| **Data Storage** | Lightweight, zero-dependency persistent JSON store with atomic file writes |
| **Deployment** | Render, Railway, Node.js VPS, Cloud Platforms |

---

## Project Structure

```text
Grilli_restaurant/
├── assets/
│   ├── css/
│   │   ├── style.css             # Base restaurant styling and animations
│   │   └── order-system.css      # Cart, modals, map tracker, and payment CSS
│   ├── images/                   # Food photos, logos, patterns, and badges
│   └── js/
│       ├── script.js             # Hero slider and mobile navbar script
│       └── app.js                # Core frontend client, cart, auth, & API logic
├── data/
│   └── grilli_db.json            # Persistent storage (Users, Menu, Orders, Bookings)
├── server/
│   ├── middleware/
│   │   └── auth.js               # JWT verification & session middleware
│   ├── routes/
│   │   ├── auth.js               # Registration, Login, Profile endpoints
│   │   ├── menu.js               # Menu retrieval & category filtering
│   │   ├── orders.js             # Order creation, tracking, cancellation
│   │   └── reservations.js       # Table reservation booking endpoints
│   ├── services/
│   │   └── notifier.js           # Nodemailer HTML template and voice scripts
│   └── server.js                 # Express application entry point
├── .gitignore
├── package.json                  # Dependencies & start scripts
└── README.md
```

---

## Getting Started Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18.x or later recommended)
- [Git](https://git-scm.com/)

### Installation & Run

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/grilli-restaurant.git
   cd grilli-restaurant
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   *(For development with auto-reload: `npm run dev`)*

4. **Access the application:**
   Open [http://localhost:5000](http://localhost:5000) (or the port displayed in your terminal) in your browser.

---

## Demo Credentials

For quick evaluation, use the pre-configured test account:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Demo Customer** | `demo@grilli.com` | `Password123!` |

*(Alternatively, click the **"⚡ 1-Click Demo Login"** button on the entry gate screen).*

---

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new customer account | No |
| `POST` | `/api/auth/login` | Log in and receive JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `PUT` | `/api/auth/profile` | Update address, phone, or profile data | Yes |

### Menu (`/api/menu`)
| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/menu` | Retrieve all dishes or filter by category (`?category=...`) | No |
| `GET` | `/api/menu/:id` | Fetch details for a specific dish | No |

### Orders (`/api/orders`)
| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/orders` | Place a validated food order | Yes |
| `GET` | `/api/orders/my-orders` | Fetch customer's order history | Yes |
| `GET` | `/api/orders/:id` | Get order details & live tracking data | Yes |
| `POST` | `/api/orders/:id/status`| Update or simulate order progress stage | Yes |
| `POST` | `/api/orders/:id/cancel`| Cancel an active placed order | Yes |
| `GET` | `/api/orders/:id/email-preview` | Get HTML receipt preview | Yes |

### Reservations (`/api/reservations`)
| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/reservations` | Reserve a restaurant dining table | Optional |
| `GET` | `/api/reservations/my-reservations` | Retrieve customer's table bookings | Yes |

---

## Deployment Guide

### Deploying to Vercel

This repository includes a pre-configured [`vercel.json`](./vercel.json) file:

1. Push this project to your GitHub repository:
   ```bash
   git add .
   git commit -m "feat: complete Grilli restaurant full-stack system"
   git push origin main
   ```
2. Log in to [Vercel](https://vercel.com/) and click **"Add New Project"**.
3. Import your GitHub repository.
4. Leave the build settings as default. Add environment variables if using custom SMTP.
5. Click **Deploy**. Vercel will build and launch your project with serverless Express routing.

### Deploying to Render / Railway / Heroku

1. Create a new **Web Service** pointing to your repository.
2. Set Build Command: `npm install`
3. Set Start Command: `node server/server.js`
4. Set Environment Variables (`PORT`, `JWT_SECRET`, etc.).

---

## Environment Variables

The project runs out of the box with sensible defaults. To configure real external email delivery, create a `.env` file in the root folder:

```env
# Server Port & Security
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here

# Optional: Gmail SMTP configuration for real email delivery
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASS=your_16_digit_google_app_password

# Or Generic SMTP
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=postmaster@yourdomain.com
SMTP_PASS=your_smtp_password
```

---

## Contributing

Contributions, feature suggestions, and issues are always welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## License

Distributed under the MIT License. See `LICENSE` for more information.
