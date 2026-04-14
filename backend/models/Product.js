const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  avatar: String,
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  shortDescription: String,
  category: { type: String, required: true, enum: ['candles', 'concrete', 'accessories', 'bundles'] },
  price: { type: Number, required: true, min: 0 },
  comparePrice: { type: Number },
  images: [{ url: String, alt: String, isPrimary: { type: Boolean, default: false } }],
  stock: { type: Number, default: 0 },
  sku: { type: String, unique: true, sparse: true },
  scent: String,
  burnTime: String,
  material: String,
  tags: [String],
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  reviews: [reviewSchema],
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },
}, { timestamps: true });

// Mongoose 9: async pre-save — no next(), just return/throw
productSchema.pre('save', async function () {
  // Auto-generate slug from name if not set
  if (!this.slug) {
    const base = this.name.toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
    // Ensure uniqueness by appending a timestamp if needed
    const existing = await mongoose.model('Product').findOne({ slug: base, _id: { $ne: this._id } });
    this.slug = existing ? `${base}-${Date.now()}` : base;
  }
  // Recalculate rating from reviews
  if (this.reviews && this.reviews.length > 0) {
    this.averageRating = this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length;
    this.reviewCount = this.reviews.length;
  }
});

module.exports = mongoose.model('Product', productSchema);
