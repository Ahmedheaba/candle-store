import Link from 'next/link';
import { Flame, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 2rem', textAlign: 'center', background: '#FAF7F2',
    }}>
      <div style={{ maxWidth: '480px' }}>
        {/* Candle illustration */}
        <div style={{ marginBottom: '40px', position: 'relative', display: 'inline-block' }}>
          <div style={{ fontSize: '5rem', opacity: 0.15, fontFamily: 'Cormorant Garamond, serif', color: '#4A3728', lineHeight: 1 }}>404</div>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            <Flame size={52} style={{ color: '#C9A96E' }} />
          </div>
        </div>

        <p style={{ fontSize: '0.65rem', letterSpacing: '0.35em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '14px' }}>
          The flame went out
        </p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416', lineHeight: 1.15, marginBottom: '16px' }}>
          Page Not Found
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', lineHeight: 1.7, marginBottom: '40px', maxWidth: '340px', margin: '0 auto 40px' }}>
          The page you're looking for seems to have wandered off. Let us guide you back to the warmth.
        </p>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '13px 30px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
            Go Home
          </Link>
          <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '13px 30px', border: '1px solid #4A3728', color: '#4A3728', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
            Shop Collection <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
