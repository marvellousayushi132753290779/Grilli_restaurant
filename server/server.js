const express = require('express');
const cors = require('cors');
const path = require('path');

// Ensure database is initialized
const db = require('./database');

// Import routes
const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/orders');
const reservationRoutes = require('./routes/reservations');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging (clean format)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (req.path.startsWith('/api')) {
      console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
    }
  });
  next();
});

// Static files (serves index.html, assets/, favicon, etc.)
app.use(express.static(path.join(__dirname, '..')));

// API Routes (mounted on both /api/* and /* for full Vercel rewrite compatibility)
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

app.use('/api/menu', menuRoutes);
app.use('/menu', menuRoutes);

app.use('/api/orders', orderRoutes);
app.use('/orders', orderRoutes);

app.use('/api/reservations', reservationRoutes);
app.use('/reservations', reservationRoutes);

// Health check
app.get(['/api/health', '/health'], (req, res) => {
  res.status(200).json({
    status: 'online',
    restaurant: 'Grilli Restaurant',
    timestamp: new Date().toISOString()
  });
});

// Single Page Application fallback for index.html
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'API route not found' });
  }
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'An internal server error occurred.'
  });
});

// Start server when run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`  Grilli Restaurant Backend Server Running     `);
    console.log(`  Local URL: http://localhost:${PORT}          `);
    console.log(`  API Health: http://localhost:${PORT}/api/health`);
    console.log(`===============================================`);
  });
}

module.exports = app;
