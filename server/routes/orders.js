const express = require('express');
const router = express.Router();
const db = require('../database');
const { requireAuth } = require('../middleware/auth');
const notifier = require('../services/notifier');

// @route   POST /api/orders
// @desc    Place a new food order (Requires Login)
router.post('/', requireAuth, (req, res) => {
  try {
    const {
      items,
      deliveryAddress,
      customerPhone,
      paymentMethod,
      specialInstructions
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Please add items before placing an order.'
      });
    }

    const finalAddress = (deliveryAddress || req.user.address || '').trim();
    if (!finalAddress) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required to place your order.'
      });
    }

    const finalPhone = (customerPhone || req.user.phone || '').trim();
    if (!finalPhone) {
      return res.status(400).json({
        success: false,
        message: 'Contact phone number is required.'
      });
    }

    // Verify each item against real menu in database
    const validatedItems = [];
    let subtotal = 0;

    for (const orderItem of items) {
      const menuItem = db.getMenuItemById(orderItem.id);
      if (!menuItem) {
        return res.status(400).json({
          success: false,
          message: `Dish "${orderItem.name || orderItem.id}" is currently unavailable.`
        });
      }

      const quantity = parseInt(orderItem.quantity, 10);
      if (isNaN(quantity) || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for item ${menuItem.name}.`
        });
      }

      const itemTotal = menuItem.price * quantity;
      subtotal += itemTotal;

      validatedItems.push({
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: quantity,
        image: menuItem.image,
        itemTotal: itemTotal
      });
    }

    // Free delivery over Rs 500, else Rs 40
    const deliveryFee = subtotal >= 500 ? 0 : 40;
    // 5% GST
    const tax = Math.round(subtotal * 0.05);
    const totalAmount = subtotal + deliveryFee + tax;

    // Create order
    const order = db.createOrder({
      userId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      customerPhone: finalPhone,
      deliveryAddress: finalAddress,
      items: validatedItems,
      subtotal,
      deliveryFee,
      tax,
      totalAmount,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      paymentStatus: paymentMethod === 'Online Payment' ? 'Paid' : 'Pending on Delivery',
      specialInstructions: specialInstructions || ''
    });

    // Auto update user's profile with address and phone if not previously set
    if (!req.user.address || !req.user.phone) {
      db.updateUser(req.user.id, {
        address: finalAddress,
        phone: finalPhone
      });
    }

    // Dispatch real email confirmation asynchronously
    notifier.sendOrderConfirmationEmail(order).then(mailRes => {
      console.log(`[Order Confirmed] Email successfully dispatched to ${order.customerEmail}`);
    }).catch(err => {
      console.error(`[Order Confirmed] Email dispatch warning:`, err.message);
    });

    const callDetails = notifier.getVoiceCallScript(order);

    return res.status(201).json({
      success: true,
      message: `Order placed successfully! Confirmation email dispatched to ${order.customerEmail}.`,
      order,
      callDetails
    });
  } catch (err) {
    console.error('Order placement error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to process order. Please try again.'
    });
  }
});

// Helper to calculate dynamic or manual order status
function resolveOrderStatus(order) {
  if (order.orderStatus === 'Cancelled') {
    return { status: 'Cancelled', step: 0 };
  }
  if (order.manualStatus) {
    let step = 1;
    if (order.manualStatus === 'Delivered') step = 4;
    else if (order.manualStatus === 'Out for Delivery' || order.manualStatus === 'On The Way') step = 3;
    else if (order.manualStatus === 'Kitchen Preparing') step = 2;
    return { status: order.manualStatus, step };
  }
  const elapsedMinutes = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000);
  if (elapsedMinutes >= 15) {
    return { status: 'Delivered', step: 4 };
  } else if (elapsedMinutes >= 5) {
    return { status: 'Out for Delivery', step: 3 };
  } else if (elapsedMinutes >= 1) {
    return { status: 'Kitchen Preparing', step: 2 };
  }
  return { status: 'Confirmed', step: 1 };
}

// @route   GET /api/orders/my-orders
// @desc    Get order history for authenticated customer
router.get('/my-orders', requireAuth, (req, res) => {
  try {
    const rawOrders = db.getUserOrders(req.user.id);
    const orders = rawOrders.map(order => {
      const resolved = resolveOrderStatus(order);
      return {
        ...order,
        orderStatus: resolved.status,
        trackerStep: resolved.step
      };
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (err) {
    console.error('Error fetching orders:', err);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch order history.'
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order details and tracking status
router.get('/:id', requireAuth, (req, res) => {
  try {
    const order = db.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    // Verify ownership
    if (order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this order.'
      });
    }

    const resolved = resolveOrderStatus(order);

    return res.status(200).json({
      success: true,
      order: {
        ...order,
        orderStatus: resolved.status,
        trackerStep: resolved.step
      }
    });
  } catch (err) {
    console.error('Error fetching order details:', err);
    return res.status(500).json({
      success: false,
      message: 'Error fetching order details.'
    });
  }
});

// @route   POST /api/orders/:id/status
// @desc    Simulate or update order status (Confirmed, Kitchen Preparing, Out for Delivery, Delivered)
router.post('/:id/status', requireAuth, (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Confirmed', 'Kitchen Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status stage.' });
    }

    const order = db.getOrderById(req.params.id);
    if (!order || order.userId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const updated = db.updateOrderStatus(req.params.id, status);
    const resolved = resolveOrderStatus(updated);

    return res.status(200).json({
      success: true,
      message: `Order status set to: ${status}`,
      order: {
        ...updated,
        orderStatus: resolved.status,
        trackerStep: resolved.step
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating order status.' });
  }
});

// @route   POST /api/orders/:id/cancel
// @desc    Cancel an order
router.post('/:id/cancel', requireAuth, (req, res) => {
  try {
    const result = db.cancelOrder(req.params.id, req.user.id);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    return res.status(200).json({
      success: true,
      message: `Order #${req.params.id} has been cancelled successfully.`,
      order: result.order
    });
  } catch (err) {
    console.error('Order cancellation error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to cancel order.'
    });
  }
});

// @route   GET /api/orders/:id/email-preview
// @desc    Get rendered HTML email receipt for this order
router.get('/:id/email-preview', requireAuth, (req, res) => {
  try {
    const order = db.getOrderById(req.params.id);
    if (!order || order.userId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const html = notifier.generateOrderEmailHtml(order);
    res.setHeader('Content-Type', 'text/html');
    return res.send(html);
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Could not generate email preview.' });
  }
});

// @route   POST /api/orders/:id/trigger-call
// @desc    Trigger automated phone confirmation call for this order
router.post('/:id/trigger-call', requireAuth, (req, res) => {
  try {
    const order = db.getOrderById(req.params.id);
    if (!order || order.userId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const callDetails = notifier.getVoiceCallScript(order);
    return res.status(200).json({
      success: true,
      message: 'Automated confirmation call connecting to ' + order.customerPhone,
      callDetails
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error triggering call.' });
  }
});

module.exports = router;
