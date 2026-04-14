const mongoose = require('mongoose');

const discountSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  type: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
  value: { type: Number, required: true },
  minOrder: { type: Number, default: 0 },
  maxUses: { type: Number, default: null },
  usedCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  expiresAt: { type: Date, default: null },
}, { timestamps: true });

discountSchema.methods.isValid = function (orderTotal = 0) {
  if (!this.isActive) return { valid: false, message: 'Code is no longer active' };
  if (this.expiresAt && new Date() > this.expiresAt) return { valid: false, message: 'Code has expired' };
  if (this.maxUses && this.usedCount >= this.maxUses) return { valid: false, message: 'Code usage limit reached' };
  if (orderTotal < this.minOrder) return { valid: false, message: `Minimum order of EGP ${this.minOrder} required` };
  return { valid: true };
};

discountSchema.methods.calculateDiscount = function (subtotal) {
  if (this.type === 'percent') return (subtotal * this.value) / 100;
  return Math.min(this.value, subtotal);
};

module.exports = mongoose.model('Discount', discountSchema);
