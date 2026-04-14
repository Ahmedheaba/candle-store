const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

router.get('/stats', protect, admin, async (req, res) => {
  try {
    const [totalProducts, totalOrders, totalUsers, allOrders] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      User.countDocuments(),
      Order.find().select('total orderStatus'),
    ]);

    const revenue = allOrders
      .filter(o => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + (o.total || 0), 0);

    const recentOrders = await Order.find()
      .sort('-createdAt')
      .limit(5)
      .select('orderNumber orderStatus total createdAt guestEmail')
      .populate('user', 'name email');

    res.json({
      success: true,
      stats: { totalProducts, totalOrders, totalUsers, revenue },
      recentOrders,
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
