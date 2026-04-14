'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Package, Mail, ArrowRight, Flame } from 'lucide-react';

function ConfirmationContent() {
  const params = useSearchParams();
  const orderNum = params.get('order') || 'LUM-00000000';
  const total = params.get('total') || '0';

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '60px 2rem 100px', textAlign: 'center' }}>
      {/* Success icon */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '28px' }}>
        <div style={{ width: '80px', height: '80px', background: '#F0E8DC', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CheckCircle size={40} style={{ color: '#C9A96E' }} />
        </div>
      </div>

      <p style={{ fontSize: '0.65rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '16px' }}>Thank you for your order</p>
      <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontWeight: 400, color: '#2C2416', lineHeight: 1.1, marginBottom: '12px' }}>
        Your Lumière order<br /><em style={{ fontStyle: 'italic', color: '#C9A96E' }}>is confirmed</em>
      </h1>

      <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, #C9A96E, transparent)', margin: '32px 0' }} />

      {/* Order details box */}
      <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', padding: '32px', marginBottom: '36px', textAlign: 'left' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div>
            <p style={{ fontSize: '0.6rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>Order Number</p>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416' }}>{orderNum}</p>
          </div>
          <div>
            <p style={{ fontSize: '0.6rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>Order Total</p>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416' }}>EGP {Number(total).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div style={{ display: 'grid', gap: '16px', marginBottom: '40px', textAlign: 'left' }}>
        {[
          { icon: Mail, title: 'Confirmation email sent', desc: 'Check your inbox for order details and updates' },
          { icon: Package, title: 'We\'re preparing your order', desc: 'Our artisans are carefully packing your items' },
          { icon: Flame, title: 'Delivery in 2–3 business days', desc: 'You\'ll receive a tracking update when your order ships' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', padding: '16px 20px', background: '#F0E8DC' }}>
            <div style={{ width: '36px', height: '36px', background: '#FAF7F2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={16} style={{ color: '#C9A96E' }} />
            </div>
            <div>
              <p style={{ fontSize: '0.85rem', fontFamily: 'Jost, sans-serif', fontWeight: 500, color: '#2C2416', marginBottom: '2px' }}>{title}</p>
              <p style={{ fontSize: '0.78rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', lineHeight: 1.5 }}>{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Discount promo */}
      <div style={{ background: '#2C2416', padding: '24px 28px', marginBottom: '36px' }}>
        <p style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#C9A96E', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>Thank you gift</p>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#FAF7F2', marginBottom: '8px' }}>10% off your next order</p>
        <p style={{ fontSize: '0.8rem', color: '#A09080', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>Use code at checkout:</p>
        <div style={{ display: 'inline-block', background: '#3A2E22', border: '1px solid #4A3728', padding: '8px 20px' }}>
          <span style={{ fontFamily: 'Jost, sans-serif', fontSize: '1rem', letterSpacing: '0.2em', color: '#C9A96E', fontWeight: 500 }}>LUMIERE10</span>
        </div>
      </div>

      {/* CTAs */}
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
          Continue Shopping <ArrowRight size={14} />
        </Link>
        <Link href="/account" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', border: '1px solid #4A3728', color: '#4A3728', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
          Track Order
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div style={{ padding: '80px', textAlign: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#4A3728' }}>Loading...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}
