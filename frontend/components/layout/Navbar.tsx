'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, Heart, User, Search, Menu, X, Flame } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/store';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  // mounted guard — prevents SSR/client mismatch from Zustand persist
  const [mounted, setMounted] = useState(false);

  const { toggleCart, count } = useCartStore();
  const { user } = useAuthStore();

  useEffect(() => {
    setMounted(true);
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Only read persisted cart count after client mount
  const cartCount = mounted ? count() : 0;

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        background: scrolled ? 'rgba(250,247,242,0.96)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid #E8DDD0' : 'none',
        transition: 'all 0.4s ease',
        padding: '0 2rem',
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

          {/* Left nav links */}
          <div className="hidden md:flex items-center gap-8">
            {[['Shop', '/shop'], ['Candles', '/shop?category=candles'], ['Concrete', '/shop?category=concrete'], ['Bundles', '/bundles'], ['Scent Quiz', '/scent-quiz']].map(([label, href]) => (
              <Link key={label} href={href} style={{ fontSize: '0.75rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#4A3728', textDecoration: 'none', fontFamily: 'Jost, sans-serif', fontWeight: 400, transition: 'color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#8B7355')}
                onMouseLeave={e => (e.currentTarget.style.color = '#4A3728')}>
                {label}
              </Link>
            ))}
          </div>

          {/* Logo */}
          <Link href="/" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Flame size={16} style={{ color: '#C9A96E' }} />
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 400, color: '#2C2416', letterSpacing: '0.12em' }}>LUMIÈRE</span>
            </div>
            <span style={{ fontSize: '0.55rem', letterSpacing: '0.35em', color: '#8B7355', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>Candles & Concrete</span>
          </Link>

          {/* Right icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button onClick={() => setSearchOpen(!searchOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4A3728', padding: '4px', display: 'flex' }}>
              <Search size={18} />
            </button>
            <Link href="/wishlist" style={{ color: '#4A3728', display: 'flex' }}><Heart size={18} /></Link>
            <Link href={user ? '/account' : '/auth/login'} style={{ color: '#4A3728', display: 'flex' }}><User size={18} /></Link>

            {/* Cart button — badge only rendered after mount to avoid hydration mismatch */}
            <button onClick={toggleCart} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4A3728', position: 'relative', padding: '4px', display: 'flex' }}>
              <ShoppingBag size={18} />
              {mounted && cartCount > 0 && (
                <span style={{ position: 'absolute', top: '-4px', right: '-6px', background: '#C9A96E', color: '#fff', borderRadius: '50%', width: '16px', height: '16px', fontSize: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Jost, sans-serif', fontWeight: 600 }}>
                  {cartCount}
                </span>
              )}
            </button>

            <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4A3728' }}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div style={{ borderTop: '1px solid #E8DDD0', padding: '12px 0', display: 'flex', justifyContent: 'center' }}>
            <form action="/shop" style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '500px' }}>
              <input name="search" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search candles, scents, decor..." autoFocus
                style={{ flex: 1, padding: '10px 16px', background: '#F0E8DC', border: 'none', outline: 'none', fontFamily: 'Jost, sans-serif', fontSize: '0.875rem', color: '#2C2416' }} />
              <button type="submit" style={{ padding: '10px 20px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.75rem', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>GO</button>
            </form>
          </div>
        )}

        {/* Mobile menu */}
        {menuOpen && (
          <div style={{ background: '#FAF7F2', borderTop: '1px solid #E8DDD0', padding: '24px 0' }}>
            {[['Home', '/'], ['Shop All', '/shop'], ['Candles', '/shop?category=candles'], ['Concrete', '/shop?category=concrete'], ['Bundles', '/bundles'], ['✨ Scent Quiz', '/scent-quiz'], ['Track Order', '/track'], ['Wishlist', '/wishlist'], ['Account', '/account']].map(([label, href]) => (
              <Link key={label} href={href} onClick={() => setMenuOpen(false)}
                style={{ display: 'block', padding: '14px 24px', fontSize: '0.8rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#4A3728', textDecoration: 'none', fontFamily: 'Jost, sans-serif', borderBottom: '1px solid #F0E8DC' }}>
                {label}
              </Link>
            ))}
          </div>
        )}
      </nav>
      {/* Spacer */}
      <div style={{ height: '72px' }} />
    </>
  );
}
