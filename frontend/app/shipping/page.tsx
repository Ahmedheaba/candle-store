import Link from 'next/link';
import { Truck, RefreshCw, Clock, MapPin, Package } from 'lucide-react';

export default function ShippingPage() {
  return (
    <div style={{ background: '#FAF7F2' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '60px 2rem 100px' }}>

        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <Truck size={32} style={{ color: '#C9A96E', marginBottom: '20px' }} />
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>Delivery & Returns</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 400, color: '#2C2416' }}>Shipping & Returns</h1>
        </div>

        {/* Shipping */}
        <section style={{ marginBottom: '60px' }}>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: '#2C2416', marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Package size={22} style={{ color: '#C9A96E' }} /> Shipping
          </h2>
          <div style={{ display: 'grid', gap: '0' }}>
            {[
              { label: 'Processing time', value: 'Orders are processed within 1–2 business days after payment confirmation.' },
              { label: 'Standard delivery', value: '2–3 business days across Greater Cairo. 3–5 days for other governorates.' },
              { label: 'Free shipping', value: 'All orders over EGP 500 qualify for free standard shipping.' },
              { label: 'Standard shipping fee', value: 'EGP 50 for orders under EGP 500.' },
              { label: 'Fragile items', value: 'Concrete pieces are packed with extra protective padding. Please allow 1 extra day for fragile orders.' },
            ].map(row => (
              <div key={row.label} style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '24px', padding: '18px 0', borderBottom: '1px solid #F0E8DC', alignItems: 'start' }}>
                <span style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', fontWeight: 500, paddingTop: '2px' }}>{row.label}</span>
                <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.7 }}>{row.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tracking */}
        <section style={{ background: '#F0E8DC', padding: '28px 32px', marginBottom: '60px', borderLeft: '3px solid #C9A96E' }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#2C2416', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={16} style={{ color: '#C9A96E' }} /> Order Tracking
          </h3>
          <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.8 }}>
            Once your order is dispatched, you'll receive an SMS with your delivery details. You can also track your order from your account dashboard, or by entering your order number on our{' '}
            <Link href="/account" style={{ color: '#4A3728', borderBottom: '1px solid #C9A96E' }}>tracking page</Link>.
          </p>
        </section>

        {/* Returns */}
        <section style={{ marginBottom: '60px' }}>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: '#2C2416', marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <RefreshCw size={22} style={{ color: '#C9A96E' }} /> Returns & Exchanges
          </h2>
          <div style={{ display: 'grid', gap: '0' }}>
            {[
              { label: 'Return window', value: '14 days from the delivery date.' },
              { label: 'Condition', value: 'Items must be unused, in original packaging, and in the same condition as received.' },
              { label: 'Non-returnable', value: 'Opened candles (for hygiene reasons), custom or personalised items, and items purchased on sale.' },
              { label: 'Damaged orders', value: 'If your order arrives damaged, please photograph it immediately and contact us at hello@lumiere.store within 48 hours. We\'ll replace it or issue a full refund.' },
              { label: 'How to return', value: 'Email hello@lumiere.store with your order number and reason for return. We\'ll arrange a courier collection.' },
              { label: 'Refund timeline', value: 'Approved refunds are processed within 5–7 business days to the original payment method.' },
            ].map(row => (
              <div key={row.label} style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '24px', padding: '18px 0', borderBottom: '1px solid #F0E8DC', alignItems: 'start' }}>
                <span style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', fontWeight: 500, paddingTop: '2px' }}>{row.label}</span>
                <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.7 }}>{row.value}</p>
              </div>
            ))}
          </div>
        </section>

        <div style={{ textAlign: 'center', background: '#2C2416', padding: '40px' }}>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: '#FAF7F2', marginBottom: '8px' }}>Questions about your order?</p>
          <p style={{ fontSize: '0.8rem', color: '#A09080', fontFamily: 'Jost, sans-serif', marginBottom: '20px' }}>We're here to help. Reach us at hello@lumiere.store</p>
          <Link href="/shop" style={{ display: 'inline-block', padding: '12px 28px', background: '#C9A96E', color: '#2C2416', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 600 }}>
            Shop Now
          </Link>
        </div>

      </div>
    </div>
  );
}
