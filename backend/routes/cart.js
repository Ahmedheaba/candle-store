const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// GET cart — returns saved DB cart with populated product details
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.product');
    // Filter out any cart items whose product was deleted
    const validItems = user.cart.filter(i => i.product != null);
    if (validItems.length !== user.cart.length) {
      user.cart = validItems;
      await user.save();
    }
    res.json({ success: true, cart: validItems });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /sync — replaces the entire DB cart with the client's current cart
// Called when a user logs in to merge their localStorage cart into their account
router.post('/sync', protect, async (req, res) => {
  try {
    const { items } = req.body; // [{ productId, quantity, variant }]
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'items must be an array' });
    }

    const user = await User.findById(req.user._id);

    // Merge: for each incoming item, add to DB cart if not already there
    for (const incoming of items) {
      const existing = user.cart.find(
        c => String(c.product) === String(incoming.productId) && c.variant === incoming.variant
      );
      if (existing) {
        // Take the higher quantity (don't lose DB qty either)
        existing.quantity = Math.max(existing.quantity, incoming.quantity);
      } else {
        user.cart.push({
          product: incoming.productId,
          quantity: incoming.quantity || 1,
          variant: incoming.variant || undefined,
        });
      }
    }

    await user.save();
    await user.populate('cart.product');
    res.json({ success: true, cart: user.cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /add
router.post('/add', protect, async (req, res) => {
  try {
    const { productId, quantity = 1, variant } = req.body;
    const user = await User.findById(req.user._id);
    const existing = user.cart.find(
      i => String(i.product) === String(productId) && i.variant === variant
    );
    if (existing) existing.quantity += quantity;
    else user.cart.push({ product: productId, quantity, variant });
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /update
router.put('/update', protect, async (req, res) => {
  try {
    const { productId, quantity, variant } = req.body;
    const user = await User.findById(req.user._id);
    const item = user.cart.find(
      i => String(i.product) === String(productId) && i.variant === variant
    );
    if (item) {
      if (quantity <= 0) {
        user.cart = user.cart.filter(
          i => !(String(i.product) === String(productId) && i.variant === variant)
        );
      } else {
        item.quantity = quantity;
      }
    }
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /remove/:productId
router.delete('/remove/:productId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter(i => String(i.product) !== req.params.productId);
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /clear
router.delete('/clear', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { cart: [] });
    res.json({ success: true, cart: [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
