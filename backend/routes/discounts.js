const express = require('express');
const router = express.Router();
const Discount = require('../models/Discount');
const { protect, admin } = require('../middleware/auth');

// Validate a discount code
router.post('/validate', async (req, res) => {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Code required' });

    const discount = await Discount.findOne({ code: code.toUpperCase() });
    if (!discount) return res.status(404).json({ success: false, message: 'Invalid discount code' });

    const check = discount.isValid(subtotal);
    if (!check.valid) return res.status(400).json({ success: false, message: check.message });

    const amount = discount.calculateDiscount(subtotal);
    res.json({
      success: true,
      discount: {
        code: discount.code,
        type: discount.type,
        value: discount.value,
        discountAmount: amount,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: Create discount code
router.post('/', protect, admin, async (req, res) => {
  try {
    const d = await Discount.create(req.body);
    res.status(201).json({ success: true, discount: d });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: List all codes
router.get('/', protect, admin, async (req, res) => {
  try {
    const discounts = await Discount.find().sort('-createdAt');
    res.json({ success: true, discounts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: Toggle active
router.put('/:id/toggle', protect, admin, async (req, res) => {
  try {
    const d = await Discount.findById(req.params.id);
    if (!d) return res.status(404).json({ success: false, message: 'Not found' });
    d.isActive = !d.isActive;
    await d.save();
    res.json({ success: true, discount: d });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
