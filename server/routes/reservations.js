const express = require('express');
const router = express.Router();
const db = require('../database');
const { optionalAuth, requireAuth } = require('../middleware/auth');

// @route   POST /api/reservations
// @desc    Book a table (online reservation)
router.post('/', optionalAuth, (req, res) => {
  try {
    const { name, phone, person, reservationDate, timeSlot, message } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name and phone number are required for table reservation.'
      });
    }

    const reservation = db.createReservation({
      userId: req.user ? req.user.id : null,
      name: name.trim(),
      phone: phone.trim(),
      personCount: person || '2 Person',
      reservationDate: reservationDate || new Date().toISOString().split('T')[0],
      timeSlot: timeSlot || '07:00 pm',
      message: (message || '').trim()
    });

    return res.status(201).json({
      success: true,
      message: 'Table reserved successfully! We look forward to hosting you at Grilli.',
      reservation
    });
  } catch (err) {
    console.error('Reservation error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to process table reservation.'
    });
  }
});

// @route   GET /api/reservations/my-reservations
// @desc    Get user's table reservations
router.get('/my-reservations', requireAuth, (req, res) => {
  try {
    const reservations = db.getUserReservations(req.user.id);
    return res.status(200).json({
      success: true,
      count: reservations.length,
      reservations
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch reservations.'
    });
  }
});

module.exports = router;
