'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, X } from 'lucide-react';
import { useCartStore } from '@/store';
import toast from 'react-hot-toast';

import { validateDiscountCode } from '@/hooks/useStore';

const DISCOUNT_CODES: Record<string, number> = {
  'LUMIERE10': 10,
  'WELCOME15': 15,
  'SUMMER20': 20,
};

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, total } = useCartStore();
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [couponError, setCouponError] = useState('');

  const subtotal = total();
  const discount = appliedCoupon ? subtotal * (appliedCoupon.percent / 100) : 0;
  const shipping = subtotal > 500 ? 0 : 50;
  const orderTotal = subtotal - discount + shipping;

  const applyCoupon = async () => {
    const code = coupon.trim().toUpperCase();
    const result = await validateDiscountCode(code, subtotal);
    if (result.success) {
      const pct = result.discount.type === 'percent' ? result.discount.value : 0;
      setAppliedCoupon({ code: result.discount.code, percent: pct });
      setCouponError('');
      toast.success(`${result.discount.type === 'percent' ? `${result.discount.value}%` : `EGP ${result.discount.value}`} discount applied!`);
    } else {
      setCouponError(result.message || 'Invalid discount code');
      setAppliedCoupon(null);
    }
  };

  if (items.length === 0) return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '80px 2rem', textAlign: 'center' }}>
      <div style={{ maxWidth: '400px', margin: '0 auto' }}>
        <ShoppingBag size={56} style={{ color: '#C4B5A5', marginBottom: '24px' }} />
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.2rem', fontWeight: 400, color: '#2C2416', marginBottom: '12px' }}>Your Cart is Empty</h1>
        <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', lineHeight: 1.7, marginBottom: '36px' }}>
          Looks like you haven't added anything yet. Explore our handcrafted collection.
        </p>
        <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 36px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
          Shop Collection <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 2rem 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>Review your items</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416' }}>Shopping Cart</h1>
        </div>
        <button onClick={() => { clearCart(); toast.success('Cart cleared'); }}
          style={{ fontSize: '0.75rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
          Clear cart
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '48px', alignItems: 'start' }}>
        {/* CART ITEMS */}
        <div>
          {/* Header row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '16px', paddingBottom: '16px', borderBottom: '1px solid #E8DDD0', marginBottom: '8px' }}>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Product</p>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', minWidth: '100px', textAlign: 'center' }}>Quantity</p>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', minWidth: '80px', textAlign: 'right' }}>Total</p>
          </div>

          {items.map((item, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '80px 1fr auto auto', gap: '16px', alignItems: 'center', padding: '20px 0', borderBottom: '1px solid #F0E8DC' }}>
              {/* Image */}
              <Link href={`/product/${item.product.slug}`}>
                <div style={{ width: '80px', height: '96px', overflow: 'hidden' }}>
                  <img src={item.product.images[0]?.url} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </Link>
              {/* Info */}
              <div>
                <Link href={`/product/${item.product.slug}`} style={{ textDecoration: 'none' }}>
                  <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 400, color: '#2C2416', marginBottom: '4px' }}>{item.product.name}</h3>
                </Link>
                {item.variant && <p style={{ fontSize: '0.7rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '4px' }}>{item.variant}</p>}
                <p style={{ fontSize: '0.8rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif' }}>EGP {item.product.price.toLocaleString()} each</p>
              </div>
              {/* Qty */}
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #E8DDD0' }}>
                <button onClick={() => updateQuantity(item.product._id, item.quantity - 1, item.variant)}
                  style={{ width: '32px', height: '32px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3728' }}>
                  <Minus size={11} />
                </button>
                <span style={{ width: '32px', textAlign: 'center', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }}>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.product._id, item.quantity + 1, item.variant)}
                  style={{ width: '32px', height: '32px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3728' }}>
                  <Plus size={11} />
                </button>
              </div>
              {/* Price + delete */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', minWidth: '80px' }}>
                <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1rem', color: '#2C2416' }}>EGP {(item.product.price * item.quantity).toLocaleString()}</span>
                <button onClick={() => removeItem(item.product._id, item.variant)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#C4B5A5', display: 'flex', transition: 'color 0.2s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#4A3728')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#C4B5A5')}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          {/* Continue shopping */}
          <div style={{ marginTop: '24px' }}>
            <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#8B7355', textDecoration: 'none', fontFamily: 'Jost, sans-serif' }}>
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* ORDER SUMMARY */}
        <div style={{ background: '#FDF9F5', padding: '36px', border: '1px solid #E8DDD0', position: 'sticky', top: '100px' }}>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 400, color: '#2C2416', marginBottom: '28px' }}>Order Summary</h2>

          {/* Coupon */}
          <div style={{ marginBottom: '28px' }}>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px' }}>Discount Code</p>
            {appliedCoupon ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#F0E8DC', border: '1px solid #C9A96E' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Tag size={14} style={{ color: '#C9A96E' }} />
                  <span style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', fontWeight: 500 }}>{appliedCoupon.code}</span>
                  <span style={{ fontSize: '0.75rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>−{appliedCoupon.percent}%</span>
                </div>
                <button onClick={() => { setAppliedCoupon(null); setCoupon(''); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B7355', display: 'flex' }}><X size={14} /></button>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: '0' }}>
                  <input value={coupon} onChange={e => { setCoupon(e.target.value); setCouponError(''); }}
                    placeholder="Enter code" onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                    style={{ flex: 1, padding: '10px 14px', border: '1px solid #E8DDD0', borderRight: 'none', background: 'transparent', outline: 'none', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }} />
                  <button onClick={applyCoupon}
                    style={{ padding: '10px 18px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>
                    Apply
                  </button>
                </div>
                {couponError && <p style={{ fontSize: '0.7rem', color: '#c0392b', fontFamily: 'Jost, sans-serif', marginTop: '6px' }}>{couponError}</p>}
                <p style={{ fontSize: '0.65rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', marginTop: '6px' }}>Try: LUMIERE10, WELCOME15</p>
              </>
            )}
          </div>

          {/* Totals */}
          <div style={{ borderTop: '1px solid #E8DDD0', paddingTop: '20px' }}>
            {[
              { label: 'Subtotal', value: `EGP ${subtotal.toLocaleString()}` },
              appliedCoupon && { label: `Discount (${appliedCoupon.percent}%)`, value: `−EGP ${discount.toLocaleString()}`, color: '#9BAE9B' },
              { label: 'Shipping', value: shipping === 0 ? 'FREE' : `EGP ${shipping}`, color: shipping === 0 ? '#9BAE9B' : undefined },
            ].filter(Boolean).map((row: any, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{row.label}</span>
                <span style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: row.color || '#4A3728' }}>{row.value}</span>
              </div>
            ))}
            {shipping > 0 && <p style={{ fontSize: '0.7rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>Add EGP {(500 - subtotal).toLocaleString()} more for free shipping</p>}
            <div style={{ height: '1px', background: '#E8DDD0', margin: '16px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '28px' }}>
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: '#2C2416' }}>Total</span>
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: '#2C2416' }}>EGP {orderTotal.toLocaleString()}</span>
            </div>
            <Link href={`/checkout${appliedCoupon ? `?code=${appliedCoupon.code}` : ''}`}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', padding: '15px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500 }}>
              Proceed to Checkout <ArrowRight size={14} />
            </Link>
            <p style={{ fontSize: '0.7rem', color: '#C4B5A5', textAlign: 'center', marginTop: '12px', fontFamily: 'Jost, sans-serif' }}>🔒 Secure checkout · Instapay or COD</p>
          </div>
        </div>
      </div>
    </div>
  );
}
