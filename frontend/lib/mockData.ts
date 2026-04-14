import type { Product } from '@/types';

export const MOCK_PRODUCTS: Product[] = [
  {
    _id: '1', name: 'Amber Dusk', slug: 'amber-dusk', category: 'candles',
    description: 'A warm amber and sandalwood blend that evokes golden evenings. Hand-poured in small batches using 100% natural soy wax, this candle fills any room with a soft, inviting glow. The slow-burning wick ensures hours of consistent, clean fragrance.',
    shortDescription: 'Warm amber & sandalwood — 45hr burn',
    price: 280, comparePrice: 350,
    images: [
      { url: 'https://images.unsplash.com/photo-1608181831718-c9fbe8c45852?w=600&q=80', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1563289142-af87b8c8b65a?w=600&q=80' },
      { url: 'https://images.unsplash.com/photo-1602607961787-1f5e6ca58f0c?w=600&q=80' },
    ],
    stock: 24, scent: 'Amber & Sandalwood', burnTime: '45 hours', material: 'Soy Wax',
    tags: ['bestseller', 'warm', 'earthy'], isFeatured: true, averageRating: 4.8, reviewCount: 127, soldCount: 340,
  },
  {
    _id: '2', name: 'Jasmine Mist', slug: 'jasmine-mist', category: 'candles',
    description: 'Delicate white jasmine and sea mist combine in this beautifully balanced floral candle. Perfect for creating a serene, spa-like atmosphere. Made with organic coconut wax for a luxuriously clean burn.',
    shortDescription: 'White jasmine & sea mist — 40hr burn',
    price: 260,
    images: [
      { url: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&q=80', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&q=80' },
    ],
    stock: 18, scent: 'Jasmine & Sea Mist', burnTime: '40 hours', material: 'Coconut Wax',
    tags: ['floral', 'fresh'], isFeatured: true, averageRating: 4.6, reviewCount: 89, soldCount: 210,
  },
  {
    _id: '3', name: 'Noir Cedar', slug: 'noir-cedar', category: 'candles',
    description: 'Deep cedarwood, black pepper, and a whisper of smoke create an intensely sophisticated atmosphere. This bold candle is for those who appreciate depth and complexity in their scents.',
    shortDescription: 'Cedarwood & black pepper — 50hr burn',
    price: 320,
    images: [
      { url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&q=80', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1602607961787-1f5e6ca58f0c?w=600&q=80' },
    ],
    stock: 15, scent: 'Cedar & Black Pepper', burnTime: '50 hours', material: 'Beeswax Blend',
    tags: ['woody', 'dark', 'masculine'], isFeatured: false, averageRating: 4.9, reviewCount: 64, soldCount: 180,
  },
  {
    _id: '4', name: 'Rose Petal', slug: 'rose-petal', category: 'candles',
    description: 'A classic, romantic blend of Bulgarian rose and soft musk. This candle captures the essence of a blooming garden in the early morning light. Perfect as a gift or a personal indulgence.',
    shortDescription: 'Bulgarian rose & musk — 38hr burn',
    price: 290, comparePrice: 340,
    images: [
      { url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=600&q=80', isPrimary: true },
    ],
    stock: 30, scent: 'Rose & Musk', burnTime: '38 hours', material: 'Soy Wax',
    tags: ['romantic', 'floral', 'gift'], isFeatured: true, averageRating: 4.7, reviewCount: 112, soldCount: 290,
  },
  {
    _id: '5', name: 'Stone Pillar Vase', slug: 'stone-pillar-vase', category: 'concrete',
    description: 'A sculptural concrete vase handcrafted using artisanal casting techniques. Its raw, matte finish and elegant proportions make it a statement piece for any interior. Each piece is unique with slight natural variations.',
    shortDescription: 'Handcast concrete — 28cm height',
    price: 450,
    images: [
      { url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1493106641515-5f7c8c1b6e23?w=600&q=80' },
    ],
    stock: 8, material: 'Architectural Concrete',
    tags: ['home decor', 'minimalist', 'unique'], isFeatured: true, averageRating: 4.9, reviewCount: 38, soldCount: 55,
  },
  {
    _id: '6', name: 'Concrete Candle Holder Set', slug: 'concrete-candle-holder-set', category: 'concrete',
    description: 'A trio of minimalist concrete candle holders in varying heights. Designed to complement our candle collection perfectly. The smooth, polished finish adds sophistication to any table setting or mantelpiece.',
    shortDescription: 'Set of 3 holders — polished finish',
    price: 380,
    images: [
      { url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&q=80', isPrimary: true },
    ],
    stock: 12, material: 'Polished Concrete',
    tags: ['set', 'minimalist', 'gift'], isFeatured: true, averageRating: 4.8, reviewCount: 52, soldCount: 95,
  },
  {
    _id: '7', name: 'Lavender Dream', slug: 'lavender-dream', category: 'candles',
    description: 'Pure Provence lavender with a hint of vanilla creates the ultimate relaxation experience. Ideal for winding down after a long day or creating a calming bedtime ritual.',
    shortDescription: 'Lavender & vanilla — 42hr burn',
    price: 270,
    images: [
      { url: 'https://images.unsplash.com/photo-1547554978-8e3e53a78e86?w=600&q=80', isPrimary: true },
    ],
    stock: 22, scent: 'Lavender & Vanilla', burnTime: '42 hours', material: 'Soy Wax',
    tags: ['calming', 'floral', 'sleep'], isFeatured: false, averageRating: 4.7, reviewCount: 95, soldCount: 245,
  },
  {
    _id: '8', name: 'Citrus Grove', slug: 'citrus-grove', category: 'candles',
    description: 'A bright, energising blend of Sicilian lemon, sweet orange, and green basil. This uplifting candle is perfect for morning rituals, workspaces, or any room that needs a burst of fresh energy.',
    shortDescription: 'Lemon, orange & basil — 36hr burn',
    price: 250,
    images: [
      { url: 'https://images.unsplash.com/photo-1602607961787-1f5e6ca58f0c?w=600&q=80', isPrimary: true },
    ],
    stock: 20, scent: 'Citrus & Basil', burnTime: '36 hours', material: 'Soy Wax',
    tags: ['fresh', 'energising', 'citrus'], isFeatured: false, averageRating: 4.5, reviewCount: 71, soldCount: 160,
  },
];

export const FEATURED_PRODUCTS = MOCK_PRODUCTS.filter(p => p.isFeatured);
export const CANDLES = MOCK_PRODUCTS.filter(p => p.category === 'candles');
export const CONCRETE = MOCK_PRODUCTS.filter(p => p.category === 'concrete');
