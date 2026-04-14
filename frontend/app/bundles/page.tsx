'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Gift, ArrowRight, Heart, Flame } from 'lucide-react';
import { useCartStore } from '@/store';
import { MOCK_PRODUCTS } from '@/lib/mockData';
import api from '@/lib/api';
import type { Product } from '@/types';
import toast from 'react-hot-toast';

const BUNDLE_DEFS = [
  {
    id: 'starter',
    name: 'The Starter Set',
    tagline: 'A warm welcome to Lumière',
    description: 'The perfect introduction to our world. Three of our most-loved candles — Amber Dusk, Jasmine Mist, and Lavender Dream — paired with a concrete holder.',
    slugs: ['amber-dusk', 'jasmine-mist', 'lavender-dream', 'concrete-candle-holder-set'],
    priceOverride: 780,
    comparePrice: 920,
    image: 'https://images.unsplash.com/photo-1608181831718-c9fbe8c45852?w=800&q=80',
    badge: 'BESTSELLER', badgeColor: '#C9A96E',
  },
  {
    id: 'romance',
    name: 'The Romance Set',
    tagline: 'Made for quiet evenings together',
    description: 'Rose Petal and Amber Dusk candles alongside a sculptural concrete holder trio. A gift that says everything without a word.',
    slugs: ['rose-petal', 'amber-dusk', 'concrete-candle-holder-set'],
    priceOverride: 650,
    comparePrice: 760,
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&q=80',
    badge: 'GIFT FAVOURITE', badgeColor: '#8B7355',
  },
  {
    id: 'dark-rituals',
    name: 'The Dark Rituals Set',
    tagline: 'For those who burn boldly',
    description: 'Noir Cedar and Amber Dusk — two of our most complex scents — matched with the Stone Pillar Vase.',
    slugs: ['noir-cedar', 'amber-dusk', 'stone-pillar-vase'],
    priceOverride: 860,
    comparePrice: 1050,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80',
    badge: 'LIMITED', badgeColor: '#2C2416',
  },
  {
    id: 'fresh-start',
    name: 'The Fresh Start Set',
    tagline: 'Light, clean, and invigorating',
    description: 'Citrus Grove and Jasmine Mist for those who prefer their spaces bright and airy. Paired with a concrete holder set.',
    slugs: ['citrus-grove', 'jasmine-mist', 'concrete-candle-holder-set'],
    priceOverride: 590,
    comparePrice: 690,
    image: 'https://images.unsplash.com/photo-1602607961787-1f5e6ca58f0c?w=800&q=80',
    badge: 'NEW', badgeColor: '#9BAE9B',
  },
];

export default function BundlesPage() {
  const { addItem, toggleCart } = useCartStore();
  const [allProducts, setAllProducts] = useState<Product[]>(MOCK_PRODUCTS);

  useEffect(() => {
    api.get('/products?limit=100')
      .then(({ data }) => { if (data.products?.length) setAllProducts(data.products); })
      .catch(() => {/* use mock */ });
  }, []);

  const addBundleToCart = (bundle: typeof BUNDLE_DEFS[0]) => {
    const items = bundle.slugs
      .map(slug => allProducts.find(p => p.slug === slug))
      .filter((p): p is Product => !!p);

    if (items.length === 0) {
      toast.error('Products not found. Make sure the database is seeded.');
      return;
    }

    const pricePerItem = Math.round(bundle.priceOverride / items.length);
    items.forEach(product => {
      addItem({ ...product, price: pricePerItem }, 1, `Bundle: ${bundle.name}`);
    });
    toast.success(`${bundle.name} added to cart!`);
    toggleCart();
  };

  return (
    <div style={{ background: '#FAF7F2' }}>
      {/* Hero */}
      <section style={{ background: '#2C2416', padding: '80px 2rem', textAlign: 'center' }}>
        <Gift size={32} style={{ color: '#C9A96E', marginBottom: '20px' }} />
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: '#C9A96E', fontFamily: 'Jost, sans-serif', marginBottom: '14px' }}>Curated Gift Sets</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.2rem, 6vw, 4rem)', fontWeight: 300, color: '#FAF7F2', lineHeight: 1.1, marginBottom: '20px' }}>
          The Art of <em style={{ fontStyle: 'italic', color: '#C9A96E' }}>Giving</em>
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#A09080', fontFamily: 'Jost, sans-serif', maxWidth: '460px', margin: '0 auto 32px', lineHeight: 1.8 }}>
          Every bundle is thoughtfully assembled — candles and concrete that belong together, wrapped beautifully, ready to give.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '28px', flexWrap: 'wrap' }}>
          {[['🎁', 'Gift wrapped'], ['✍️', 'Personal note included'], ['🚚', 'Free shipping over EGP 500']].map(([icon, label]) => (
            <div key={String(label)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1rem' }}>{icon}</span>
              <span style={{ fontSize: '0.75rem', color: '#A09080', fontFamily: 'Jost, sans-serif', letterSpacing: '0.1em' }}>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Bundles */}
      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '72px 2rem 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(540px, 1fr))', gap: '32px' }}>
          {BUNDLE_DEFS.map(bundle => {
            const items = bundle.slugs
              .map(slug => allProducts.find(p => p.slug === slug))
              .filter((p): p is Product => !!p);
            const saving = bundle.comparePrice - bundle.priceOverride;

            return (
              <div key={bundle.id} style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', overflow: 'hidden', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                {/* Image */}
                <div style={{ position: 'relative', overflow: 'hidden' }}>
                  <img src={bundle.image} alt={bundle.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: '320px', transition: 'transform 0.5s' }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.04)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')} />
                  <div style={{ position: 'absolute', top: '14px', left: '14px', background: bundle.badgeColor, color: '#fff', fontSize: '0.58rem', letterSpacing: '0.15em', padding: '4px 10px', fontFamily: 'Jost, sans-serif' }}>
                    {bundle.badge}
                  </div>
                  <div style={{ position: 'absolute', bottom: '14px', left: '14px', background: 'rgba(250,247,242,0.92)', padding: '4px 10px' }}>
                    <p style={{ fontSize: '0.62rem', color: '#9BAE9B', fontFamily: 'Jost, sans-serif', letterSpacing: '0.1em' }}>SAVE EGP {saving.toLocaleString()}</p>
                  </div>
                </div>

                {/* Content */}
                <div style={{ padding: '28px 22px', display: 'flex', flexDirection: 'column' }}>
                  <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#C9A96E', fontFamily: 'Jost, sans-serif', marginBottom: '8px', fontStyle: 'italic' }}>{bundle.tagline}</p>
                  <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', fontWeight: 400, color: '#2C2416', marginBottom: '10px', lineHeight: 1.2 }}>{bundle.name}</h2>
                  <p style={{ fontSize: '0.8rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.75, marginBottom: '16px', flex: 1 }}>{bundle.description}</p>

                  {/* Included */}
                  <div style={{ marginBottom: '18px' }}>
                    <p style={{ fontSize: '0.6rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>What's included</p>
                    {items.length > 0
                      ? items.map(item => (
                        <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '5px' }}>
                          <div style={{ width: '5px', height: '5px', background: '#C9A96E', borderRadius: '50%', flexShrink: 0 }} />
                          <span style={{ fontSize: '0.75rem', fontFamily: 'Jost, sans-serif', color: '#4A3728' }}>{item.name}</span>
                        </div>
                      ))
                      : bundle.slugs.map(s => (
                        <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '5px' }}>
                          <div style={{ width: '5px', height: '5px', background: '#E8DDD0', borderRadius: '50%', flexShrink: 0 }} />
                          <span style={{ fontSize: '0.75rem', fontFamily: 'Jost, sans-serif', color: '#C4B5A5' }}>{s.replace(/-/g, ' ')}</span>
                        </div>
                      ))
                    }
                  </div>

                  {/* Price */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '14px' }}>
                    <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#2C2416' }}>EGP {bundle.priceOverride.toLocaleString()}</span>
                    <span style={{ fontSize: '0.88rem', color: '#C4B5A5', textDecoration: 'line-through', fontFamily: 'Jost, sans-serif' }}>EGP {bundle.comparePrice.toLocaleString()}</span>
                  </div>

                  <button onClick={() => addBundleToCart(bundle)}
                    style={{ width: '100%', padding: '11px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.68rem', letterSpacing: '0.18em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', transition: 'background 0.2s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#2C2416')}
                    onMouseLeave={e => (e.currentTarget.style.background = '#4A3728')}>
                    <Gift size={13} /> Add Bundle to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom gifting */}
      <section style={{ background: '#F0E8DC', padding: '60px 2rem', textAlign: 'center' }}>
        <Heart size={24} style={{ color: '#C9A96E', marginBottom: '16px' }} />
        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 400, color: '#2C2416', marginBottom: '12px' }}>Looking for something custom?</h2>
        <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', maxWidth: '420px', margin: '0 auto 28px', lineHeight: 1.7 }}>
          We create bespoke gifting sets for corporate orders, weddings, and special occasions. Minimum 10 sets.
        </p>
        <a href="mailto:gifts@lumiere.store" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '13px 32px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
          Enquire About Custom Sets <ArrowRight size={13} />
        </a>
      </section>
    </div>
  );
}
