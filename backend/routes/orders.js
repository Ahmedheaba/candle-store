const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Discount = require('../models/Discount');
const { protect, optionalAuth, admin } = require('../middleware/auth');
const { sendOrderConfirmation } = require('../utils/email');

// Helper: find product by ObjectId or slug
async function findProduct(idOrSlug) {
  if (!idOrSlug) return null;
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Product.findById(idOrSlug);
    if (byId) return byId;
  }
  return Product.findOne({ slug: idOrSlug }) || null;
}

// ─── Place order ──────────────────────────────────────────────────────────────
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, guestEmail, discountCode, notes, instapayReference } = req.body;

    if (!items?.length)
      return res.status(400).json({ success: false, message: 'No items in order' });
    if (!paymentMethod)
      return res.status(400).json({ success: false, message: 'Payment method is required' });
    if (!shippingAddress?.name || !shippingAddress?.street || !shippingAddress?.city)
      return res.status(400).json({ success: false, message: 'Shipping address is incomplete' });

    // ── 1. Validate stock BEFORE making any changes ───────────────────────────
    const resolved = [];
    for (const item of items) {
      const product = await findProduct(item.product);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found. Please refresh your cart and try again.`,
        });
      }
      const qty = Math.max(1, parseInt(item.quantity) || 1);

      // Check stock availability
      if (product.stock < qty) {
        if (product.stock === 0) {
          return res.status(400).json({
            success: false,
            message: `"${product.name}" is sold out.`,
          });
        }
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} unit${product.stock > 1 ? 's' : ''} of "${product.name}" are available.`,
        });
      }
      resolved.push({ product, qty });
    }

    // ── 2. Build order items & deduct stock ───────────────────────────────────
    let subtotal = 0;
    const orderItems = [];

    for (const { product, qty } of resolved) {
      subtotal += product.price * qty;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0]?.url || '',
        price: product.price,
        quantity: qty,
        variant: items.find(i => String(i.product) === String(product._id) || i.product === product.slug)?.variant || undefined,
      });

      // Decrement stock, increment soldCount atomically
      await Product.findByIdAndUpdate(product._id, {
        $inc: { stock: -qty, soldCount: qty },
      });
    }

    // ── 3. Apply discount code ────────────────────────────────────────────────
    let discount = 0;
    let appliedCode;
    if (discountCode) {
      try {
        const dc = await Discount.findOne({ code: discountCode.toUpperCase(), isActive: true });
        if (dc) {
          const check = dc.isValid(subtotal);
          if (check.valid) {
            discount = dc.calculateDiscount(subtotal);
            appliedCode = dc.code;
            dc.usedCount = (dc.usedCount || 0) + 1;
            await dc.save();
          }
        }
      } catch { /* discount failure is non-fatal */ }
    }

    const shippingCost = subtotal > 500 ? 0 : 50;
    const total = subtotal + shippingCost - discount;

    // ── 4. Create order ───────────────────────────────────────────────────────
    const order = await Order.create({
      user: req.user?._id || undefined,
      guestEmail: req.user ? undefined : (guestEmail || undefined),
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      shippingCost,
      discount,
      discountCode: appliedCode,
      total,
      notes: notes || undefined,
      instapayReference: instapayReference || undefined,
      statusHistory: [{ status: 'pending', note: 'Order placed successfully' }],
    });

    res.status(201).json({ success: true, order });

    // Send confirmation email (non-blocking — after response sent)
    const emailTo = req.user?.email || guestEmail;
    if (emailTo) sendOrderConfirmation(order, emailTo);
  } catch (err) {
    console.error('Place order error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── My orders ────────────────────────────────────────────────────────────────
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort('-createdAt')
      .select('orderNumber orderStatus paymentMethod total createdAt items');
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Track by order number ────────────────────────────────────────────────────
router.get('/track/:orderNumber', async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber })
      .populate('items.product', 'name images');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Admin: all orders ────────────────────────────────────────────────────────
router.get('/', protect, admin, async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const query = status ? { orderStatus: status } : {};
    const orders = await Order.find(query)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('user', 'name email');
    const total = await Order.countDocuments(query);
    res.json({ success: true, orders, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Admin: update order status ───────────────────────────────────────────────
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const { orderStatus, paymentStatus, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (orderStatus) {
      // If cancelling — restore stock
      if (orderStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: item.quantity, soldCount: -item.quantity },
          });
        }
      }
      order.orderStatus = orderStatus;
      order.statusHistory.push({ status: orderStatus, note: note || '' });
    }
    if (paymentStatus) order.paymentStatus = paymentStatus;
    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
