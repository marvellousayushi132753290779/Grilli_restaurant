const express = require('express');
const router = express.Router();
const db = require('../database');

// @route   GET /api/menu
// @desc    Get all menu items or filter by category
router.get('/', (req, res) => {
  try {
    const category = req.query.category;
    const items = db.getMenu(category);
    
    // Also gather unique categories
    const allItems = db.getMenu();
    const categories = ['All', ...new Set(allItems.map(i => i.category))];

    return res.status(200).json({
      success: true,
      count: items.length,
      categories,
      items
    });
  } catch (err) {
    console.error('Menu fetch error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch menu items.'
    });
  }
});

// @route   GET /api/menu/:id
// @desc    Get single menu item by ID
router.get('/:id', (req, res) => {
  try {
    const item = db.getMenuItemById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found.'
      });
    }
    return res.status(200).json({
      success: true,
      item
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Error fetching menu item.'
    });
  }
});

module.exports = router;
