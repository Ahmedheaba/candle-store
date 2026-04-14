'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Flame, Star, Truck, RefreshCw, Shield } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import { MOCK_PRODUCTS, FEATURED_PRODUCTS } from '@/lib/mockData';
import api from '@/lib/api';
import type { Product } from '@/types';

export default function HomePage() {
  const [allProducts, setAllProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>(FEATURED_PRODUCTS);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [allRes, featRes] = await Promise.all([
          api.get('/products?limit=100'),
          api.get('/products?featured=true&limit=8'),
        ]);
        if (allRes.data.products?.length) setAllProducts(allRes.data.products);
        if (featRes.data.products?.length) setFeaturedProducts(featRes.data.products);
      } catch {
        // Keep mock data if API unreachable
      }
    };
    fetchProducts();
  }, []);

  return (
    <div style={{ background: '#FAF7F2' }}>
      {/* HERO */}
      <section style={{ position: 'relative', height: '95vh', minHeight: '600px', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <img src="https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=1600&q=85" alt="Candles" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(105deg, rgba(44,36,22,0.75) 0%, rgba(44,36,22,0.3) 60%, transparent 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '1400px', margin: '0 auto', padding: '0 2rem', width: '100%' }}>
          <div style={{ maxWidth: '580px' }}>
            <p className="animate-fade-up" style={{ fontSize: '0.65rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: '#C9A96E', fontFamily: 'Jost, sans-serif', marginBottom: '20px', animationDelay: '0.1s', opacity: 0 }}>✦ Handcrafted in Egypt</p>
            <h1 className="animate-fade-up" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(3rem, 7vw, 5.5rem)', fontWeight: 300, color: '#FAF7F2', lineHeight: 1.05, marginBottom: '28px', animationDelay: '0.2s', opacity: 0 }}>
              Light your world<br /><em style={{ fontStyle: 'italic', color: '#C9A96E' }}>beautifully</em>
            </h1>
            <p className="animate-fade-up" style={{ fontSize: '1rem', color: 'rgba(250,247,242,0.75)', fontFamily: 'Jost, sans-serif', fontWeight: 300, lineHeight: 1.7, marginBottom: '40px', animationDelay: '0.35s', opacity: 0 }}>
              Discover our collection of hand-poured candles and sculptural concrete objects — crafted to transform everyday spaces into warm sanctuaries.
            </p>
            <div className="animate-fade-up" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', animationDelay: '0.5s', opacity: 0 }}>
              <Link href="/shop" style={{ padding: '14px 36px', background: '#FAF7F2', color: '#2C2416', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                Shop Collection <ArrowRight size={14} />
              </Link>
              <Link href="/shop?category=candles" style={{ padding: '14px 36px', border: '1px solid rgba(250,247,242,0.5)', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                Explore Candles
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div style={{ background: '#2C2416', padding: '14px 0', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: '60px', animation: 'marquee 20s linear infinite', whiteSpace: 'nowrap' }}>
          {Array(4).fill(['✦ HAND-POURED', '✦ NATURAL SOY WAX', '✦ FREE SHIPPING OVER EGP 500', '✦ ARTISAN CRAFTED', '✦ SHIPS IN 2-3 DAYS', '✦ MADE IN EGYPT']).flat().map((t, i) => (
            <span key={i} style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: '#C9A96E', fontFamily: 'Jost, sans-serif' }}>{t}</span>
          ))}
        </div>
        <style>{`@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-25%); } }`}</style>
      </div>

      {/* CATEGORIES */}
      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '80px 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>Our Collections</p>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 400, color: '#2C2416' }}>Crafted with Intention</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          {[
            { title: 'Candles', sub: 'Hand-poured, natural wax', img: 'https://images.unsplash.com/photo-1608181831718-c9fbe8c45852?w=800&q=80', href: '/shop?category=candles', count: '12+ scents' },
            { title: 'Concrete', sub: 'Sculptural home objects', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80', href: '/shop?category=concrete', count: '8+ pieces' },
          ].map((cat) => (
            <Link key={cat.title} href={cat.href} style={{ textDecoration: 'none', display: 'block', position: 'relative', aspectRatio: '4/5', overflow: 'hidden' }}>
              <img src={cat.img} alt={cat.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s ease' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(44,36,22,0.8) 0%, transparent 55%)' }} />
              <div style={{ position: 'absolute', bottom: '32px', left: '32px', right: '32px' }}>
                <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: '#C9A96E', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>{cat.count}</p>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#FAF7F2', marginBottom: '16px' }}>{cat.title}</h3>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#FAF7F2', fontFamily: 'Jost, sans-serif' }}>
                  Explore <ArrowRight size={12} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section style={{ background: '#F0E8DC', padding: '80px 2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px' }}>Bestsellers</p>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 400, color: '#2C2416' }}>Featured Collection</h2>
            </div>
            <Link href="/shop" style={{ fontSize: '0.7rem', letterSpacing: '0.15em', color: '#8B7355', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'Jost, sans-serif', borderBottom: '1px solid #C4B5A5', paddingBottom: '2px' }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px' }}>
            {featuredProducts.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </section>

      {/* LIFESTYLE BANNER */}
      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '80px 2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '480px' }}>
          <div style={{ background: '#2C2416', padding: '64px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Flame size={28} style={{ color: '#C9A96E', marginBottom: '24px' }} />
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontWeight: 300, color: '#FAF7F2', lineHeight: 1.2, marginBottom: '20px' }}>
              The art of<br /><em style={{ fontStyle: 'italic', color: '#C9A96E' }}>slow living</em>
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#A09080', fontFamily: 'Jost, sans-serif', lineHeight: 1.8, marginBottom: '36px', maxWidth: '320px' }}>
              Each candle is a ritual. Each concrete piece, a conversation. We craft objects that invite you to pause, breathe, and be present.
            </p>
            <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.7rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#C9A96E', textDecoration: 'none', fontFamily: 'Jost, sans-serif' }}>
              Our Story <ArrowRight size={13} />
            </Link>
          </div>
          <div style={{ overflow: 'hidden' }}>
            <img src="https://images.unsplash.com/photo-1542621334-a254cf47733d?w=800&q=80" alt="Lifestyle" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      {/* ALL PRODUCTS */}
      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px' }}>Full Range</p>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 400, color: '#2C2416' }}>Shop All Products</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px' }}>
          {allProducts.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
        <div style={{ textAlign: 'center', marginTop: '48px' }}>
          <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 40px', border: '1px solid #4A3728', color: '#4A3728', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
            View Full Shop <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* TRUST BADGES */}
      <section style={{ background: '#F0E8DC', padding: '56px 2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px' }}>
          {[
            { icon: Truck, title: 'Free Shipping', desc: 'On all orders above EGP 500' },
            { icon: RefreshCw, title: 'Easy Returns', desc: '14-day hassle-free returns' },
            { icon: Shield, title: 'Secure Payments', desc: 'Instapay & Cash on Delivery' },
            { icon: Star, title: 'Premium Quality', desc: '100% natural soy & coconut wax' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} style={{ textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', background: '#FAF7F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Icon size={20} style={{ color: '#C9A96E' }} />
              </div>
              <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 400, color: '#2C2416', marginBottom: '6px' }}>{title}</h4>
              <p style={{ fontSize: '0.78rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '80px 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px' }}>Testimonials</p>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 400, color: '#2C2416' }}>What Our Customers Say</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {[
            { name: 'Nour A.', rating: 5, text: 'The Amber Dusk candle has completely transformed my evenings. The scent is intoxicating without being overpowering — pure luxury.', product: 'Amber Dusk' },
            { name: 'Yasmine M.', rating: 5, text: 'The concrete candle holder set is even more beautiful in person. The craftsmanship is exceptional. Already ordered a second set as a gift.', product: 'Concrete Holder Set' },
            { name: 'Omar K.', rating: 5, text: 'Finally a local brand that matches international quality. Noir Cedar is my new signature scent. Fast delivery too!', product: 'Noir Cedar' },
          ].map(r => (
            <div key={r.name} style={{ background: '#FDF9F5', padding: '32px', borderTop: '2px solid #C9A96E' }}>
              <div style={{ display: 'flex', gap: '3px', marginBottom: '16px' }}>
                {Array(r.rating).fill(0).map((_, i) => <Star key={i} size={13} fill="#C9A96E" stroke="none" />)}
              </div>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.05rem', color: '#4A3728', lineHeight: 1.7, marginBottom: '20px', fontStyle: 'italic' }}>"{r.text}"</p>
              <p style={{ fontSize: '0.75rem', fontFamily: 'Jost, sans-serif', fontWeight: 500, color: '#2C2416' }}>{r.name}</p>
              <p style={{ fontSize: '0.65rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Purchased: {r.product}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SCENT QUIZ PROMO */}
      <section style={{ background: '#F0E8DC', padding: '0 2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', alignItems: 'center' }}>
          <div style={{ padding: '64px 0' }}>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '14px' }}>✨ New — AI Powered</p>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 400, color: '#2C2416', lineHeight: 1.2, marginBottom: '18px' }}>
              Not sure where<br />to start?
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.8, marginBottom: '32px', maxWidth: '380px' }}>
              Take our 60-second AI scent quiz and get a personalised recommendation tailored to your mood, space, and fragrance personality.
            </p>
            <Link href="/scent-quiz" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500 }}>
              Find My Scent <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ position: 'relative', minHeight: '320px', overflow: 'hidden' }}>
            <img src="https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=700&q=80" alt="Scent quiz"
              style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(240,232,220,0.6), transparent)' }} />
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section style={{ background: '#2C2416', padding: '72px 2rem', textAlign: 'center' }}>
        <Flame size={24} style={{ color: '#C9A96E', marginBottom: '20px' }} />
        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.6rem, 4vw, 2.6rem)', fontWeight: 300, color: '#FAF7F2', marginBottom: '12px' }}>Join the Inner Circle</h2>
        <p style={{ fontSize: '0.875rem', color: '#A09080', fontFamily: 'Jost, sans-serif', marginBottom: '32px', maxWidth: '420px', margin: '0 auto 32px' }}>
          Be the first to know about new collections, exclusive offers, and the art of slow living.
        </p>
        <div style={{ display: 'flex', maxWidth: '420px', margin: '0 auto' }}>
          <input type="email" placeholder="your@email.com" style={{ flex: 1, padding: '14px 20px', background: '#3A2E22', border: '1px solid #4A3728', borderRight: 'none', color: '#FAF7F2', fontSize: '0.875rem', outline: 'none', fontFamily: 'Jost, sans-serif' }} />
          <button style={{ padding: '14px 28px', background: '#C9A96E', border: 'none', cursor: 'pointer', color: '#2C2416', fontSize: '0.7rem', letterSpacing: '0.18em', fontFamily: 'Jost, sans-serif', fontWeight: 600, textTransform: 'uppercase' }}>Subscribe</button>
        </div>
        <p style={{ fontSize: '0.7rem', color: '#5C4A38', marginTop: '12px', fontFamily: 'Jost, sans-serif' }}>Use code WELCOME15 for 15% off your first order</p>
      </section>
    </div>
  );
}
