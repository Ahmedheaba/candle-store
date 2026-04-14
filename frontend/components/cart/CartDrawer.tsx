'use client';
import Link from 'next/link';
import { X, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore } from '@/store';

export default function CartDrawer() {
  const { items, isOpen, toggleCart, updateQuantity, removeItem, total } = useCartStore();
  const cartTotal = total();
  const shipping = cartTotal > 500 ? 0 : 50;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div onClick={toggleCart} style={{ position: 'fixed', inset: 0, background: 'rgba(44,36,22,0.4)', zIndex: 1100, backdropFilter: 'blur(2px)' }} />

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: '420px', maxWidth: '100vw',
        background: '#FDF9F5', zIndex: 1200, display: 'flex', flexDirection: 'column',
        boxShadow: '-20px 0 60px rgba(44,36,22,0.12)',
        animation: 'slideInRight 0.35s ease'
      }}>
        <style>{`@keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }`}</style>

        {/* Header */}
        <div style={{ padding: '24px 28px', borderBottom: '1px solid #E8DDD0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', fontWeight: 400, color: '#2C2416' }}>Your Cart</h2>
            <p style={{ fontSize: '0.7rem', letterSpacing: '0.12em', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{items.length} item{items.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={toggleCart} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4A3728', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 28px' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', paddingTop: '60px' }}>
              <ShoppingBag size={40} style={{ color: '#C4B5A5', margin: '0 auto 16px' }} />
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: '#4A3728', marginBottom: '8px' }}>Your cart is empty</p>
              <p style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '24px' }}>Discover our handcrafted collection</p>
              <button onClick={toggleCart} style={{ padding: '10px 28px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
                <Link href="/shop" style={{ color: 'inherit', textDecoration: 'none' }}>Shop Now</Link>
              </button>
            </div>
          ) : (
            items.map((item, i) => (
              <div key={`${item.product._id}-${item.variant}-${i}`} style={{ display: 'flex', gap: '16px', paddingBottom: '20px', marginBottom: '20px', borderBottom: '1px solid #F0E8DC' }}>
                <div style={{ width: '80px', height: '96px', flexShrink: 0, overflow: 'hidden' }}>
                  <img src={item.product.images[0]?.url} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1rem', fontWeight: 400, color: '#2C2416', marginBottom: '4px' }}>{item.product.name}</h4>
                  {item.variant && <p style={{ fontSize: '0.7rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '4px' }}>{item.variant}</p>}
                  <p style={{ fontSize: '0.85rem', color: '#4A3728', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>EGP {item.product.price.toLocaleString()}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #E8DDD0' }}>
                      <button onClick={() => updateQuantity(item.product._id, item.quantity - 1, item.variant)}
                        style={{ width: '28px', height: '28px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3728' }}>
                        <Minus size={12} />
                      </button>
                      <span style={{ width: '28px', textAlign: 'center', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product._id, item.quantity + 1, item.variant)}
                        style={{ width: '28px', height: '28px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3728' }}>
                        <Plus size={12} />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item.product._id, item.variant)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#C4B5A5', transition: 'color 0.2s' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#4A3728')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#C4B5A5')}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ borderTop: '1px solid #E8DDD0', padding: '24px 28px' }}>
            <div style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Subtotal</span>
                <span style={{ fontSize: '0.8rem', color: '#4A3728', fontFamily: 'Jost, sans-serif' }}>EGP {cartTotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Shipping</span>
                <span style={{ fontSize: '0.8rem', color: shipping === 0 ? '#9BAE9B' : '#4A3728', fontFamily: 'Jost, sans-serif' }}>{shipping === 0 ? 'FREE' : `EGP ${shipping}`}</span>
              </div>
              {shipping > 0 && <p style={{ fontSize: '0.7rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>Free shipping on orders over EGP 500</p>}
              <div style={{ height: '1px', background: '#E8DDD0', margin: '12px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1rem', color: '#2C2416' }}>Total</span>
                <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: '#2C2416' }}>EGP {(cartTotal + shipping).toLocaleString()}</span>
              </div>
            </div>
            <Link href="/checkout" onClick={toggleCart}
              style={{ display: 'block', width: '100%', padding: '14px', background: '#4A3728', color: '#FAF7F2', textAlign: 'center', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500, marginBottom: '10px' }}>
              Proceed to Checkout
            </Link>
            <Link href="/cart" onClick={toggleCart}
              style={{ display: 'block', width: '100%', padding: '12px', border: '1px solid #E8DDD0', color: '#4A3728', textAlign: 'center', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
              View Cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
