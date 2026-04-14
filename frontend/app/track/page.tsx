'use client';
import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Package, Truck, CheckCircle, Clock, MapPin, Flame, X } from 'lucide-react';
import api from '@/lib/api';

interface OrderStatus {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  total: number;
  createdAt: string;
  statusHistory: { status: string; updatedAt: string; note?: string }[];
  shippingAddress: { name: string; street: string; city: string; country: string };
  items: { name: string; image?: string; quantity: number; price: number }[];
}

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

const STATUS_META: Record<string, { label: string; icon: any; color: string; desc: string }> = {
  pending:    { label: 'Order Received',   icon: Clock,        color: '#C9A96E', desc: 'We received your order and are reviewing it' },
  confirmed:  { label: 'Confirmed',        icon: CheckCircle,  color: '#8B7355', desc: 'Your order has been confirmed and payment verified' },
  processing: { label: 'Being Prepared',   icon: Package,      color: '#C9A96E', desc: 'Our team is carefully packing your items' },
  shipped:    { label: 'Out for Delivery', icon: Truck,        color: '#9BAE9B', desc: 'Your order is on its way to you' },
  delivered:  { label: 'Delivered',        icon: CheckCircle,  color: '#5a8a5a', desc: 'Your order has arrived. Enjoy!' },
  cancelled:  { label: 'Cancelled',        icon: X,            color: '#c0392b', desc: 'This order has been cancelled' },
};

// Demo orders for when backend isn't connected
const DEMO_ORDERS: Record<string, OrderStatus> = {
  'LUM-DEMO001': {
    orderNumber: 'LUM-DEMO001',
    orderStatus: 'shipped',
    paymentStatus: 'paid',
    paymentMethod: 'instapay',
    total: 610,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    statusHistory: [
      { status: 'pending', updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), note: 'Order placed' },
      { status: 'confirmed', updatedAt: new Date(Date.now() - 44 * 60 * 60 * 1000).toISOString(), note: 'Payment confirmed' },
      { status: 'processing', updatedAt: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(), note: 'Packing your order' },
      { status: 'shipped', updatedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), note: 'Left our Cairo studio' },
    ],
    shippingAddress: { name: 'Nour Ahmed', street: '15 El-Tahrir St', city: 'Cairo', country: 'Egypt' },
    items: [
      { name: 'Amber Dusk', quantity: 2, price: 280 },
      { name: 'Concrete Candle Holder Set', quantity: 1, price: 50 },
    ],
  },
};

function TrackingContent() {
  const searchParams = useSearchParams();
  const defaultNum = searchParams.get('order') || '';

  const [orderNum, setOrderNum] = useState(defaultNum);
  const [inputVal, setInputVal] = useState(defaultNum);
  const [order, setOrder] = useState<OrderStatus | null>(defaultNum ? DEMO_ORDERS[defaultNum] || null : null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const lookupOrder = async () => {
    const num = inputVal.trim().toUpperCase();
    if (!num) return;
    setLoading(true);
    setNotFound(false);
    setOrder(null);

    // Check demo orders first
    if (DEMO_ORDERS[num]) {
      setOrder(DEMO_ORDERS[num]);
      setOrderNum(num);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get(`/orders/track/${num}`);
      setOrder(data.order);
      setOrderNum(num);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = order ? STATUS_STEPS.indexOf(order.orderStatus) : -1;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '48px 2rem 80px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <Flame size={28} style={{ color: '#C9A96E', marginBottom: '16px' }} />
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.35em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px' }}>Where is my order?</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416' }}>Track Your Order</h1>
      </div>

      {/* Search */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '48px', boxShadow: '0 2px 20px rgba(74,55,40,0.08)' }}>
        <input
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && lookupOrder()}
          placeholder="Enter your order number (e.g. LUM-DEMO001)"
          style={{ flex: 1, padding: '16px 20px', border: '1px solid #E8DDD0', borderRight: 'none', background: '#FDF9F5', outline: 'none', fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }} />
        <button onClick={lookupOrder} disabled={loading}
          style={{ padding: '16px 28px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', whiteSpace: 'nowrap' }}>
          <Search size={15} /> {loading ? 'Searching…' : 'Track'}
        </button>
      </div>

      <p style={{ textAlign: 'center', fontSize: '0.72rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', marginTop: '-36px', marginBottom: '48px' }}>
        Try demo order: <button onClick={() => { setInputVal('LUM-DEMO001'); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B7355', fontFamily: 'Jost, sans-serif', fontSize: '0.72rem', textDecoration: 'underline' }}>LUM-DEMO001</button>
      </p>

      {/* Not found */}
      {notFound && (
        <div style={{ textAlign: 'center', padding: '40px', background: '#FDF9F5', border: '1px solid #E8DDD0' }}>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#4A3728', marginBottom: '8px' }}>Order not found</p>
          <p style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Double-check your order number or contact us at hello@lumiere.store</p>
        </div>
      )}

      {/* Order found */}
      {order && (
        <div>
          {/* Order header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '36px', padding: '24px', background: '#FDF9F5', border: '1px solid #E8DDD0' }}>
            <div>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>Order Number</p>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416' }}>{order.orderNumber}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>Total</p>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416' }}>EGP {order.total.toLocaleString()}</p>
            </div>
          </div>

          {/* Status timeline */}
          {order.orderStatus !== 'cancelled' ? (
            <div style={{ marginBottom: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', position: 'relative', overflowX: 'auto', padding: '8px 0 20px' }}>
                {/* Connector line */}
                <div style={{ position: 'absolute', top: '24px', left: '5%', right: '5%', height: '2px', background: '#E8DDD0', zIndex: 0 }} />
                <div style={{ position: 'absolute', top: '24px', left: '5%', height: '2px', background: '#C9A96E', zIndex: 0, width: `${Math.min(currentStepIdx / (STATUS_STEPS.length - 1), 1) * 90}%`, transition: 'width 0.6s ease' }} />

                {STATUS_STEPS.map((s, i) => {
                  const meta = STATUS_META[s];
                  const done = i <= currentStepIdx;
                  const active = i === currentStepIdx;
                  const Icon = meta.icon;
                  return (
                    <div key={s} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', position: 'relative', zIndex: 1, minWidth: '80px' }}>
                      <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: done ? meta.color : '#FAF7F2', border: `2px solid ${done ? meta.color : '#E8DDD0'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.4s', boxShadow: active ? `0 0 0 4px ${meta.color}22` : 'none' }}>
                        <Icon size={18} style={{ color: done ? '#fff' : '#C4B5A5' }} />
                      </div>
                      <span style={{ fontSize: '0.62rem', textAlign: 'center', fontFamily: 'Jost, sans-serif', color: done ? '#2C2416' : '#C4B5A5', letterSpacing: '0.08em', textTransform: 'uppercase', lineHeight: 1.3 }}>{meta.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Current status message */}
              <div style={{ background: '#F0E8DC', padding: '16px 20px', borderLeft: '3px solid #C9A96E', marginTop: '8px' }}>
                <p style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', fontWeight: 500 }}>
                  {STATUS_META[order.orderStatus]?.label}
                </p>
                <p style={{ fontSize: '0.78rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', marginTop: '2px' }}>
                  {STATUS_META[order.orderStatus]?.desc}
                </p>
              </div>
            </div>
          ) : (
            <div style={{ background: '#fff5f5', border: '1px solid #f5c6c6', padding: '20px 24px', marginBottom: '36px' }}>
              <p style={{ fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#c0392b' }}>This order has been cancelled.</p>
            </div>
          )}

          {/* Status history */}
          <div style={{ marginBottom: '36px' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#2C2416', marginBottom: '16px' }}>Status History</h3>
            {[...order.statusHistory].reverse().map((h, i) => (
              <div key={i} style={{ display: 'flex', gap: '16px', paddingBottom: '14px', marginBottom: '14px', borderBottom: '1px solid #F0E8DC' }}>
                <div style={{ width: '10px', height: '10px', background: i === 0 ? '#C9A96E' : '#E8DDD0', borderRadius: '50%', marginTop: '5px', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', fontWeight: 500, color: '#2C2416', textTransform: 'capitalize', marginBottom: '2px' }}>
                    {STATUS_META[h.status]?.label || h.status}
                  </p>
                  {h.note && <p style={{ fontSize: '0.75rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '2px' }}>{h.note}</p>}
                  <p style={{ fontSize: '0.7rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>
                    {new Date(h.updatedAt).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Delivery + items */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', padding: '20px' }}>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={12} /> Delivering To
              </p>
              <p style={{ fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#2C2416', lineHeight: 1.7 }}>
                {order.shippingAddress.name}<br />
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.country}
              </p>
            </div>
            <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', padding: '20px' }}>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Package size={12} /> Items ({order.items.length})
              </p>
              {order.items.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728' }}>{item.name} ×{item.quantity}</span>
                  <span style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#8B7355' }}>EGP {(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div style={{ padding: '80px', textAlign: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#4A3728' }}>Loading…</div>}>
      <TrackingContent />
    </Suspense>
  );
}
