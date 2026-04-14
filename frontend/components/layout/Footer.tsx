'use client';
import Link from 'next/link';
import { Flame, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: '#2C2416', color: '#C4B5A5', marginTop: '80px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '64px 2rem 40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '48px', marginBottom: '56px' }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Flame size={18} style={{ color: '#C9A96E' }} />
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#FAF7F2', letterSpacing: '0.15em' }}>LUMIÈRE</span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.7', maxWidth: '260px', color: '#A09080' }}>
              Handcrafted candles and sculptural concrete objects for the discerning home. Made with love in Egypt.
            </p>
            <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
              {[ExternalLink, ExternalLink].map((Icon, i) => (
                <a key={i} href="#" style={{ width: '36px', height: '36px', border: '1px solid #4A3728', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C4B5A5', textDecoration: 'none', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#C9A96E'; e.currentTarget.style.color = '#C9A96E'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#4A3728'; e.currentTarget.style.color = '#C4B5A5'; }}>
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 style={{ fontFamily: 'Jost, sans-serif', fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '20px', fontWeight: 500 }}>Shop</h4>
            {[['All Products', '/shop'], ['Candles', '/shop?category=candles'], ['Concrete', '/shop?category=concrete'], ['Gift Bundles', '/bundles'], ['Scent Quiz', '/scent-quiz'], ['New Arrivals', '/shop?sort=newest']].map(([label, href]) => (
              <Link key={label} href={href} style={{ display: 'block', fontSize: '0.875rem', color: '#A09080', textDecoration: 'none', marginBottom: '10px', transition: 'color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#FAF7F2')}
                onMouseLeave={e => (e.currentTarget.style.color = '#A09080')}>
                {label}
              </Link>
            ))}
          </div>

          {/* Info */}
          <div>
            <h4 style={{ fontFamily: 'Jost, sans-serif', fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '20px', fontWeight: 500 }}>Information</h4>
            {[['About Us', '/about'], ['Our Story', '/about'], ['Candle Care', '/candle-care'], ['Shipping & Returns', '/shipping'], ['Track Your Order', '/track'], ['Privacy Policy', '/privacy']].map(([label, href]) => (
              <Link key={label} href={href} style={{ display: 'block', fontSize: '0.875rem', color: '#A09080', textDecoration: 'none', marginBottom: '10px', transition: 'color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#FAF7F2')}
                onMouseLeave={e => (e.currentTarget.style.color = '#A09080')}>
                {label}
              </Link>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontFamily: 'Jost, sans-serif', fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#C9A96E', marginBottom: '20px', fontWeight: 500 }}>Contact</h4>
            {[
              [Mail, 'hello@lumiere.store'],
              [Phone, '+20 100 000 0000'],
              [MapPin, 'Cairo, Egypt'],
            ].map(([Icon, text], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', fontSize: '0.875rem', color: '#A09080' }}>
                <Icon size={14} style={{ color: '#C9A96E', flexShrink: 0 }} />
                <span>{text as string}</span>
              </div>
            ))}
            {/* Newsletter */}
            <div style={{ marginTop: '24px' }}>
              <p style={{ fontSize: '0.75rem', letterSpacing: '0.1em', color: '#C9A96E', marginBottom: '10px', textTransform: 'uppercase' }}>Newsletter</p>
              <div style={{ display: 'flex' }}>
                <input type="email" placeholder="your@email.com" style={{ flex: 1, padding: '10px 14px', background: '#3A2E22', border: '1px solid #4A3728', borderRight: 'none', color: '#FAF7F2', fontSize: '0.8rem', outline: 'none', fontFamily: 'Jost, sans-serif' }} />
                <button style={{ padding: '10px 16px', background: '#C9A96E', border: 'none', cursor: 'pointer', color: '#2C2416', fontSize: '0.7rem', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif', fontWeight: 500 }}>JOIN</button>
              </div>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #3A2E22', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <p style={{ fontSize: '0.75rem', color: '#5C4A38' }}>© 2024 Lumière. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {['💳 Instapay', '🚚 Cash on Delivery'].map(txt => (
              <span key={txt} style={{ fontSize: '0.7rem', padding: '4px 10px', border: '1px solid #3A2E22', color: '#5C4A38', borderRadius: '2px' }}>{txt}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
