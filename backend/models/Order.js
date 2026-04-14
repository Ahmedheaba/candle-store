const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  guestEmail: String,
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    image: String,
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    variant: String,
  }],
  shippingAddress: {
    name: String, phone: String, street: String,
    city: String, state: String,
    country: { type: String, default: 'EG' },
    postalCode: String,
  },
  paymentMethod: { type: String, enum: ['cod', 'instapay'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
  },
  subtotal: Number,
  shippingCost: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  discountCode: String,
  total: Number,
  notes: String,
  statusHistory: [{
    status: String,
    updatedAt: { type: Date, default: Date.now },
    note: String,
  }],
  instapayReference: String,
}, { timestamps: true });

// Mongoose 9: async pre-save — no next()
orderSchema.pre('save', async function () {
  if (!this.orderNumber) {
    this.orderNumber = 'LUM-' + Date.now().toString().slice(-8);
  }
});

module.exports = mongoose.model('Order', orderSchema);
