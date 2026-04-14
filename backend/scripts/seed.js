/**
 * Lumière — Database Seed Script
 * Run: node scripts/seed.js
 *
 * IMPORTANT: Do NOT pre-hash passwords here.
 * The User model's pre('save') hook handles hashing automatically.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');
const Discount = require('../models/Discount');

const ADMIN_EMAIL = 'admin@lumiere.store';
const ADMIN_PASSWORD = 'Admin123!'; // Plain text — the hook will hash it

const discountCodes = [
  { code: 'WELCOME15', type: 'percent', value: 15, minOrder: 0, maxUses: null },
  { code: 'LUMIERE10', type: 'percent', value: 10, minOrder: 0, maxUses: null },
  { code: 'SUMMER20', type: 'percent', value: 20, minOrder: 500, maxUses: 100 },
  { code: 'FREESHIP', type: 'fixed', value: 50, minOrder: 0, maxUses: 200 },
];

const products = [
  {
    name: 'Amber Dusk', slug: 'amber-dusk', category: 'candles',
    description: 'A warm amber and sandalwood blend that evokes golden evenings. Hand-poured in small batches using 100% natural soy wax.',
    shortDescription: 'Warm amber & sandalwood — 45hr burn',
    price: 280, comparePrice: 350,
    images: [
      { url: 'https://images.unsplash.com/photo-1608181831718-c9fbe8c45852?w=600&q=80', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1563289142-af87b8c8b65a?w=600&q=80' },
    ],
    stock: 24, scent: 'Amber & Sandalwood', burnTime: '45 hours', material: 'Natural Soy Wax',
    tags: ['bestseller', 'warm', 'earthy'], isFeatured: true, averageRating: 4.8, reviewCount: 127, soldCount: 340,
  },
  {
    name: 'Jasmine Mist', slug: 'jasmine-mist', category: 'candles',
    description: 'Delicate white jasmine and sea mist combine in this beautifully balanced floral candle.',
    shortDescription: 'White jasmine & sea mist — 40hr burn',
    price: 260,
    images: [{ url: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&q=80', isPrimary: true }],
    stock: 18, scent: 'Jasmine & Sea Mist', burnTime: '40 hours', material: 'Coconut Wax',
    tags: ['floral', 'fresh', 'relaxing'], isFeatured: true, averageRating: 4.6, reviewCount: 89, soldCount: 210,
  },
  {
    name: 'Noir Cedar', slug: 'noir-cedar', category: 'candles',
    description: 'Deep cedarwood, black pepper, and a whisper of smoke create an intensely sophisticated atmosphere.',
    shortDescription: 'Cedarwood & black pepper — 50hr burn',
    price: 320,
    images: [{ url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&q=80', isPrimary: true }],
    stock: 15, scent: 'Cedar & Black Pepper', burnTime: '50 hours', material: 'Beeswax Blend',
    tags: ['woody', 'dark', 'bold'], isFeatured: false, averageRating: 4.9, reviewCount: 64, soldCount: 180,
  },
  {
    name: 'Rose Petal', slug: 'rose-petal', category: 'candles',
    description: 'A classic, romantic blend of Bulgarian rose and soft musk.',
    shortDescription: 'Bulgarian rose & musk — 38hr burn',
    price: 290, comparePrice: 340,
    images: [{ url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=600&q=80', isPrimary: true }],
    stock: 30, scent: 'Rose & Musk', burnTime: '38 hours', material: 'Natural Soy Wax',
    tags: ['romantic', 'floral', 'gift'], isFeatured: true, averageRating: 4.7, reviewCount: 112, soldCount: 290,
  },
  {
    name: 'Lavender Dream', slug: 'lavender-dream', category: 'candles',
    description: 'Pure Provence lavender with a hint of vanilla creates the ultimate relaxation experience.',
    shortDescription: 'Lavender & vanilla — 42hr burn',
    price: 270,
    images: [{ url: 'https://images.unsplash.com/photo-1547554978-8e3e53a78e86?w=600&q=80', isPrimary: true }],
    stock: 22, scent: 'Lavender & Vanilla', burnTime: '42 hours', material: 'Natural Soy Wax',
    tags: ['calming', 'sleep', 'relaxing'], isFeatured: false, averageRating: 4.7, reviewCount: 95, soldCount: 245,
  },
  {
    name: 'Citrus Grove', slug: 'citrus-grove', category: 'candles',
    description: 'A bright, energising blend of Sicilian lemon, sweet orange, and green basil.',
    shortDescription: 'Lemon, orange & basil — 36hr burn',
    price: 250,
    images: [{ url: 'https://images.unsplash.com/photo-1602607961787-1f5e6ca58f0c?w=600&q=80', isPrimary: true }],
    stock: 20, scent: 'Citrus & Basil', burnTime: '36 hours', material: 'Natural Soy Wax',
    tags: ['fresh', 'energising', 'citrus'], isFeatured: false, averageRating: 4.5, reviewCount: 71, soldCount: 160,
  },
  {
    name: 'Stone Pillar Vase', slug: 'stone-pillar-vase', category: 'concrete',
    description: 'A sculptural concrete vase handcrafted using artisanal casting techniques.',
    shortDescription: 'Handcast architectural concrete — 28cm',
    price: 450,
    images: [{ url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80', isPrimary: true }],
    stock: 8, material: 'Architectural Concrete',
    tags: ['home decor', 'minimalist', 'statement'], isFeatured: true, averageRating: 4.9, reviewCount: 38, soldCount: 55,
  },
  {
    name: 'Concrete Candle Holder Set', slug: 'concrete-candle-holder-set', category: 'concrete',
    description: 'A trio of minimalist concrete candle holders in varying heights.',
    shortDescription: 'Set of 3 polished concrete holders',
    price: 380,
    images: [{ url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&q=80', isPrimary: true }],
    stock: 12, material: 'Polished Concrete',
    tags: ['set', 'minimalist', 'gift'], isFeatured: true, averageRating: 4.8, reviewCount: 52, soldCount: 95,
  },
];

async function seed() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to:', process.env.MONGODB_URI, '\n');

    // ── Clear collections ──────────────────────────────────────────────────────
    await Product.deleteMany({});
    await User.deleteMany({ role: 'admin' });
    await Discount.deleteMany({});
    console.log('🗑️  Cleared products, admin users, and discount codes\n');

    // ── Seed products ──────────────────────────────────────────────────────────
    const createdProducts = await Product.insertMany(products);
    console.log(`📦 Seeded ${createdProducts.length} products:`);
    createdProducts.forEach(p => console.log(`   ✓ ${p.name} — EGP ${p.price}`));

    // ── Seed discount codes ────────────────────────────────────────────────────
    await Discount.insertMany(discountCodes);
    console.log(`\n🏷️  Seeded ${discountCodes.length} discount codes:`);
    discountCodes.forEach(d => console.log(`   ✓ ${d.code} — ${d.value}${d.type === 'percent' ? '%' : ' EGP'} off`));

    // ── Seed admin user ────────────────────────────────────────────────────────
    // Use 'new User() + save()' so the pre('save') hook fires and hashes the password
    const admin = new User({
      name: 'Lumière Admin',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin',
      isEmailVerified: true,
    });
    await admin.save(); // <— triggers the bcrypt pre-save hook

    console.log(`\n👤 Admin user created:`);
    console.log(`   Email:    ${ADMIN_EMAIL}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log(`   Role:     admin`);

    console.log('\n✨ Seed complete! Your Lumière store is ready.\n');
    console.log('──────────────────────────────────────────────');
    console.log('Start backend:  node server.js');
    console.log('Start frontend: cd ../frontend && npm run dev');
    console.log('──────────────────────────────────────────────\n');
  } catch (err) {
    console.error('\n❌ Seed error:', err.message);
    if (err.code === 11000) {
      console.error('   Duplicate key — try running again, the clear step should handle it.');
    }
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
