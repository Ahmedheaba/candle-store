const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

// GET all users — admin only
router.get('/', protect, admin, async (req, res) => {
  try {
    const users = await User.find().sort('-createdAt').select('-password');
    res.json({ success: true, users, total: users.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
