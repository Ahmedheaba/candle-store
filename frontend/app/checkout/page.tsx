'use client';
import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Check, Banknote, CreditCard, Shield, Lock, AlertCircle } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const LOCAL_CODES: Record<string, number> = { LUMIERE10: 10, WELCOME15: 15, SUMMER20: 20 };

// ─── Egyptian phone validation ────────────────────────────────────────────────
// Valid formats: 01xxxxxxxxx (11 digits) or +201xxxxxxxxx or 201xxxxxxxxx
// Operators: 010 (Vodafone), 011 (Etisalat), 012 (Orange), 015 (We)
function validateEgyptianPhone(phone: string): { valid: boolean; message?: string; formatted?: string } {
  const digits = phone.replace(/[\s\-().+]/g, '');

  let local = digits;
  if (local.startsWith('20')) local = local.slice(2);
  if (local.startsWith('0')) {
    // already has leading 0
  } else {
    local = '0' + local;
  }

  if (local.length !== 11) {
    return { valid: false, message: 'Phone number must be 11 digits (e.g. 01012345678)' };
  }
  if (!local.startsWith('01')) {
    return { valid: false, message: 'Egyptian numbers must start with 01' };
  }
  const operator = local.slice(0, 3);
  if (!['010', '011', '012', '015'].includes(operator)) {
    return { valid: false, message: `Unknown operator "${operator}" — must be 010, 011, 012, or 015` };
  }

  const formatted = `+20 ${local.slice(1, 3)} ${local.slice(3, 7)} ${local.slice(7)}`;
  return { valid: true, formatted };
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  street?: string;
  city?: string;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const couponCode = searchParams.get('code') || '';

  const { items, total, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const subtotal = total();
  const discountPct = LOCAL_CODES[couponCode.toUpperCase()] || 0;
  const discount = subtotal * (discountPct / 100);
  const shipping = subtotal > 500 ? 0 : 50;
  const orderTotal = subtotal - discount + shipping;

  const [step, setStep] = useState<'info' | 'payment' | 'review'>('info');
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'instapay'>('cod');
  const [instapayRef, setInstapayRef] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    notes: '',
  });

  const setField = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    // Clear error on change
    if (errors[k as keyof FormErrors]) {
      setErrors(e => ({ ...e, [k]: undefined }));
    }
  };

  const validateStep1 = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.name.trim()) newErrors.name = 'Full name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!validateEmail(form.email)) newErrors.email = 'Enter a valid email address';
    if (!form.street.trim()) newErrors.street = 'Street address is required';
    if (!form.city.trim()) newErrors.city = 'City is required';

    // Egyptian phone validation
    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else {
      const phoneCheck = validateEgyptianPhone(form.phone);
      if (!phoneCheck.valid) {
        newErrors.phone = phoneCheck.message;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const placeOrder = async () => {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const phoneCheck = validateEgyptianPhone(form.phone);
      const formattedPhone = phoneCheck.formatted || form.phone;

      const payload = {
        items: items.map(i => ({
          product: i.product._id,
          quantity: i.quantity,
          variant: i.variant,
        })),
        shippingAddress: {
          name: form.name.trim(),
          phone: formattedPhone,
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          country: 'EG',
        },
        paymentMethod,
        guestEmail: !user ? form.email : undefined,
        discountCode: couponCode || undefined,
        notes: form.notes || undefined,
        instapayReference: paymentMethod === 'instapay' ? instapayRef : undefined,
      };

      const { data } = await api.post('/orders', payload);
      clearCart();
      router.push(`/order-confirmation?order=${data.order.orderNumber}&total=${data.order.total}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Shared styles
  const fieldStyle = (hasError?: string): React.CSSProperties => ({
    width: '100%', padding: '12px 16px',
    border: `1px solid ${hasError ? '#e74c3c' : '#E8DDD0'}`,
    background: hasError ? '#fff5f5' : '#FDF9F5',
    outline: 'none', fontSize: '0.875rem',
    fontFamily: 'Jost, sans-serif', color: '#2C2416',
    transition: 'border-color 0.2s',
  });

  const lStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.65rem', letterSpacing: '0.15em',
    textTransform: 'uppercase', color: '#8B7355',
    fontFamily: 'Jost, sans-serif', marginBottom: '6px', fontWeight: 500,
  };

  const ErrorMsg = ({ msg }: { msg?: string }) => msg ? (
    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
      <AlertCircle size={12} style={{ color: '#e74c3c', flexShrink: 0 }} />
      <p style={{ fontSize: '0.7rem', color: '#e74c3c', fontFamily: 'Jost, sans-serif', margin: 0 }}>{msg}</p>
    </div>
  ) : null;

  if (items.length === 0) return (
    <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center', padding: '0 2rem' }}>
      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: '#2C2416', marginBottom: '16px' }}>Your cart is empty</p>
      <Link href="/shop" style={{ color: '#4A3728', fontFamily: 'Jost, sans-serif', fontSize: '0.875rem' }}>← Back to Shop</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 2rem 80px' }}>
      <div style={{ marginBottom: '40px' }}>
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>Almost there</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416' }}>Checkout</h1>
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '48px' }}>
        {(['info', 'payment', 'review'] as const).map((s, i) => {
          const labels = ['Delivery Info', 'Payment', 'Review Order'];
          const done = ['info', 'payment', 'review'].indexOf(step) > i;
          const active = step === s;
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < 2 ? 1 : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: done ? 'pointer' : 'default' }}
                onClick={() => done && setStep(s)}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? '#C9A96E' : active ? '#4A3728' : '#E8DDD0', flexShrink: 0, transition: 'background 0.3s' }}>
                  {done ? <Check size={13} style={{ color: '#fff' }} /> : <span style={{ fontSize: '0.7rem', color: active ? '#FAF7F2' : '#8B7355', fontFamily: 'Jost, sans-serif' }}>{i + 1}</span>}
                </div>
                <span style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', color: active ? '#2C2416' : '#8B7355', whiteSpace: 'nowrap' }}>{labels[i]}</span>
              </div>
              {i < 2 && <div style={{ flex: 1, height: '1px', background: done ? '#C9A96E' : '#E8DDD0', margin: '0 16px', transition: 'background 0.3s' }} />}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '48px', alignItems: 'start' }}>
        {/* FORM */}
        <div>

          {/* ── STEP 1: Delivery ── */}
          {step === 'info' && (
            <div>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#2C2416', marginBottom: '28px' }}>Delivery Information</h2>
              {!user && (
                <div style={{ background: '#F0E8DC', padding: '14px 18px', marginBottom: '24px' }}>
                  <p style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728' }}>
                    Have an account? <Link href="/auth/login?redirect=/checkout" style={{ color: '#4A3728', fontWeight: 500 }}>Sign in</Link> for faster checkout, or continue as guest.
                  </p>
                </div>
              )}

              <div style={{ display: 'grid', gap: '18px' }}>
                {/* Name + Phone */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={lStyle}>Full Name *</label>
                    <input value={form.name} onChange={e => setField('name', e.target.value)}
                      placeholder="Your full name" style={fieldStyle(errors.name)} />
                    <ErrorMsg msg={errors.name} />
                  </div>
                  <div>
                    <label style={lStyle}>Phone Number *</label>
                    <input
                      value={form.phone}
                      onChange={e => setField('phone', e.target.value)}
                      onBlur={() => {
                        if (form.phone) {
                          const check = validateEgyptianPhone(form.phone);
                          if (!check.valid) {
                            setErrors(e => ({ ...e, phone: check.message }));
                          } else {
                            setForm(f => ({ ...f, phone: check.formatted! }));
                            setErrors(e => ({ ...e, phone: undefined }));
                          }
                        }
                      }}
                      placeholder="01012345678"
                      style={fieldStyle(errors.phone)}
                    />
                    <ErrorMsg msg={errors.phone} />
                    {!errors.phone && form.phone && validateEgyptianPhone(form.phone).valid && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                        <Check size={11} style={{ color: '#9BAE9B' }} />
                        <span style={{ fontSize: '0.68rem', color: '#9BAE9B', fontFamily: 'Jost, sans-serif' }}>Valid Egyptian number</span>
                      </div>
                    )}
                    <p style={{ fontSize: '0.65rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', marginTop: '3px' }}>
                      Format: 010 / 011 / 012 / 015 + 8 digits
                    </p>
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label style={lStyle}>Email Address *</label>
                  <input type="email" value={form.email} onChange={e => setField('email', e.target.value)}
                    placeholder="your@email.com" style={fieldStyle(errors.email)} />
                  <ErrorMsg msg={errors.email} />
                </div>

                {/* Street */}
                <div>
                  <label style={lStyle}>Street Address *</label>
                  <input value={form.street} onChange={e => setField('street', e.target.value)}
                    placeholder="Building, Street, Area" style={fieldStyle(errors.street)} />
                  <ErrorMsg msg={errors.street} />
                </div>

                {/* City + Governorate */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={lStyle}>City *</label>
                    <input value={form.city} onChange={e => setField('city', e.target.value)}
                      placeholder="Cairo" style={fieldStyle(errors.city)} />
                    <ErrorMsg msg={errors.city} />
                  </div>
                  <div>
                    <label style={lStyle}>Governorate</label>
                    <select value={form.state} onChange={e => setField('state', e.target.value)}
                      style={{ ...fieldStyle(), cursor: 'pointer' }}>
                      <option value="">Select governorate</option>
                      {['Cairo', 'Giza', 'Alexandria', 'Dakahlia', 'Red Sea', 'Beheira', 'Fayoum', 'Gharbiya', 'Ismailia', 'Menofia', 'Minya', 'Qalyubia', 'New Valley', 'Suez', 'Aswan', 'Asyut', 'Beni Suef', 'Port Said', 'Damietta', 'Sharkia', 'South Sinai', 'Kafr El Sheikh', 'Matrouh', 'Luxor', 'Qena', 'North Sinai', 'Sohag'].map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label style={lStyle}>Order Notes (optional)</label>
                  <textarea value={form.notes} onChange={e => setField('notes', e.target.value)}
                    rows={3} placeholder="Apartment number, delivery instructions…"
                    style={{ ...fieldStyle(), resize: 'vertical' }} />
                </div>
              </div>

              <button
                onClick={() => { if (validateStep1()) setStep('payment'); }}
                style={{ width: '100%', marginTop: '28px', padding: '14px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                Continue to Payment <ChevronRight size={15} />
              </button>
            </div>
          )}

          {/* ── STEP 2: Payment ── */}
          {step === 'payment' && (
            <div>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#2C2416', marginBottom: '28px' }}>Payment Method</h2>
              <div style={{ display: 'grid', gap: '14px', marginBottom: '28px' }}>
                {[
                  { id: 'cod', icon: Banknote, title: 'Cash on Delivery', desc: 'Pay with cash when your order arrives at your door' },
                  { id: 'instapay', icon: CreditCard, title: 'Instapay', desc: 'Fast & secure bank transfer via Instapay' },
                ].map(m => (
                  <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '18px', border: `2px solid ${paymentMethod === m.id ? '#4A3728' : '#E8DDD0'}`, cursor: 'pointer', background: paymentMethod === m.id ? '#FAF7F2' : 'transparent', transition: 'all 0.2s' }}>
                    <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id as any)} style={{ accentColor: '#4A3728' }} />
                    <m.icon size={22} style={{ color: paymentMethod === m.id ? '#C9A96E' : '#C4B5A5', flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', fontWeight: 500, color: '#2C2416', marginBottom: '2px' }}>{m.title}</p>
                      <p style={{ fontSize: '0.75rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{m.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {paymentMethod === 'instapay' && (
                <div style={{ background: '#F0E8DC', padding: '18px 22px', marginBottom: '24px', borderLeft: '3px solid #C9A96E' }}>
                  <p style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', marginBottom: '10px', fontWeight: 500 }}>Instapay Instructions</p>
                  <p style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#5C4A38', lineHeight: 1.7, marginBottom: '14px' }}>
                    1. Transfer <strong>EGP {orderTotal.toLocaleString()}</strong> to Instapay number: <strong>01000000000</strong><br />
                    2. Enter your transaction reference below
                  </p>
                  <label style={lStyle}>Transaction Reference *</label>
                  <input value={instapayRef} onChange={e => setInstapayRef(e.target.value)}
                    placeholder="e.g. TXN-123456789" style={{ ...fieldStyle(!instapayRef && instapayRef !== '' ? 'err' : undefined), background: '#FAF7F2' }} />
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setStep('info')} style={{ padding: '13px 22px', border: '1px solid #E8DDD0', background: 'transparent', color: '#4A3728', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.12em', fontFamily: 'Jost, sans-serif' }}>← Back</button>
                <button onClick={() => {
                  if (paymentMethod === 'instapay' && !instapayRef.trim()) {
                    toast.error('Please enter your Instapay reference number'); return;
                  }
                  setStep('review');
                }} style={{ flex: 1, padding: '13px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  Review Order <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: Review ── */}
          {step === 'review' && (
            <div>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#2C2416', marginBottom: '24px' }}>Review Your Order</h2>

              {[
                {
                  label: 'Shipping to',
                  value: `${form.name}\n${form.phone}\n${form.street}, ${form.city}${form.state ? ', ' + form.state : ''}\nEgypt`,
                },
                {
                  label: 'Payment',
                  value: paymentMethod === 'cod' ? '🚚 Cash on Delivery' : `💳 Instapay — Ref: ${instapayRef}`,
                },
                ...(form.notes ? [{ label: 'Notes', value: form.notes }] : []),
              ].map(row => (
                <div key={row.label} style={{ background: '#F0E8DC', padding: '16px 20px', marginBottom: '12px' }}>
                  <p style={{ fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>{row.label}</p>
                  <p style={{ fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#2C2416', whiteSpace: 'pre-line', lineHeight: 1.6 }}>{row.value}</p>
                </div>
              ))}

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button onClick={() => setStep('payment')} style={{ padding: '13px 22px', border: '1px solid #E8DDD0', background: 'transparent', color: '#4A3728', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.12em', fontFamily: 'Jost, sans-serif' }}>← Back</button>
                <button onClick={placeOrder} disabled={loading}
                  style={{ flex: 1, padding: '14px', background: loading ? '#C4B5A5' : '#4A3728', color: '#FAF7F2', border: 'none', cursor: loading ? 'wait' : 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  {loading ? 'Placing Order…' : <><Lock size={13} /> Place Order — EGP {orderTotal.toLocaleString()}</>}
                </button>
              </div>
              <p style={{ fontSize: '0.7rem', color: '#C4B5A5', textAlign: 'center', marginTop: '10px', fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                <Shield size={11} /> Your information is secure and encrypted
              </p>
            </div>
          )}
        </div>

        {/* ORDER SUMMARY SIDEBAR */}
        <div style={{ background: '#FDF9F5', padding: '28px', border: '1px solid #E8DDD0', position: 'sticky', top: '100px' }}>
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#2C2416', marginBottom: '20px' }}>Order Summary</h3>
          <div style={{ marginBottom: '20px' }}>
            {items.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'center' }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <img src={item.product.images[0]?.url} alt={item.product.name}
                    style={{ width: '52px', height: '62px', objectFit: 'cover' }} />
                  <span style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', background: '#4A3728', color: '#FAF7F2', borderRadius: '50%', fontSize: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Jost, sans-serif' }}>
                    {item.quantity}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#2C2416', marginBottom: '2px' }}>{item.product.name}</p>
                  {item.variant && <p style={{ fontSize: '0.7rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{item.variant}</p>}
                </div>
                <span style={{ fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', whiteSpace: 'nowrap' }}>
                  EGP {(item.product.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #E8DDD0', paddingTop: '16px' }}>
            {[
              { label: 'Subtotal', value: `EGP ${subtotal.toLocaleString()}` },
              ...(discountPct > 0 ? [{ label: `Discount (${discountPct}%)`, value: `−EGP ${discount.toLocaleString()}`, color: '#9BAE9B' }] : []),
              { label: 'Shipping', value: shipping === 0 ? 'FREE' : `EGP ${shipping}`, color: shipping === 0 ? '#9BAE9B' : undefined },
            ].map((row, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.78rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{row.label}</span>
                <span style={{ fontSize: '0.78rem', color: (row as any).color || '#4A3728', fontFamily: 'Jost, sans-serif' }}>{row.value}</span>
              </div>
            ))}
            <div style={{ height: '1px', background: '#E8DDD0', margin: '12px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.05rem', color: '#2C2416' }}>Total</span>
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#2C2416' }}>EGP {orderTotal.toLocaleString()}</span>
            </div>
            {shipping > 0 && (
              <p style={{ fontSize: '0.68rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>
                Add EGP {(500 - subtotal).toLocaleString()} more for free shipping
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div style={{ padding: '80px', textAlign: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#4A3728' }}>Loading…</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
