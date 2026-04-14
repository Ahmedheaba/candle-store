'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Package, Heart, MapPin, LogOut, Flame, Edit3 } from 'lucide-react';
import { useAuthStore } from '@/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface Order {
  _id: string;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  total: number;
  createdAt: string;
  items: { name: string; quantity: number; price: number; image?: string }[];
}

const STATUS_COLOR: Record<string, string> = {
  pending: '#C9A96E', confirmed: '#8B7355', processing: '#8B7355',
  shipped: '#9BAE9B', delivered: '#5a8a5a', cancelled: '#c0392b',
};

export default function AccountPage() {
  const { user, logout, updateUser } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'profile' | 'addresses'>('overview');

  // Real orders from API
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersLoaded, setOrdersLoaded] = useState(false);

  // Profile form
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [profileSaving, setProfileSaving] = useState(false);

  const fetchOrders = async () => {
    if (ordersLoaded) return; // don't refetch if already loaded
    setOrdersLoading(true);
    try {
      const { data } = await api.get('/orders/my');
      setOrders(data.orders || []);
      setOrdersLoaded(true);
    } catch {
      toast.error('Could not load orders');
    } finally {
      setOrdersLoading(false);
    }
  };

  // Fetch orders when user visits overview or orders tab
  useEffect(() => {
    if (user && (activeTab === 'overview' || activeTab === 'orders')) {
      fetchOrders();
    }
  }, [user, activeTab]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const saveProfile = async () => {
    if (!profileForm.name.trim()) { toast.error('Name cannot be empty'); return; }
    setProfileSaving(true);
    try {
      const { data } = await api.put('/auth/me', { name: profileForm.name.trim(), phone: profileForm.phone.trim() });
      updateUser(data.user);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  if (!user) return (
    <div style={{ maxWidth: '500px', margin: '80px auto', textAlign: 'center', padding: '0 2rem' }}>
      <Flame size={40} style={{ color: '#C9A96E', marginBottom: '20px' }} />
      <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: '#2C2416', marginBottom: '12px' }}>Sign in to your account</h2>
      <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '32px' }}>Access your orders, wishlist, and account details</p>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <Link href="/auth/login" style={{ padding: '13px 28px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>Sign In</Link>
        <Link href="/auth/register" style={{ padding: '13px 28px', border: '1px solid #4A3728', color: '#4A3728', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>Register</Link>
      </div>
    </div>
  );

  const totalSpent = orders.filter(o => o.orderStatus !== 'cancelled').reduce((s, o) => s + o.total, 0);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 2rem 80px' }}>
      <div style={{ marginBottom: '40px' }}>
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>My Account</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416' }}>
          Hello, <em style={{ fontStyle: 'italic', color: '#C9A96E' }}>{user.name.split(' ')[0]}</em>
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '40px', alignItems: 'start' }}>
        {/* ── Sidebar ── */}
        <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', overflow: 'hidden' }}>
          <div style={{ background: '#2C2416', padding: '24px', textAlign: 'center' }}>
            <div style={{ width: '56px', height: '56px', background: '#4A3728', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
              <User size={24} style={{ color: '#C9A96E' }} />
            </div>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.05rem', color: '#FAF7F2', marginBottom: '2px' }}>{user.name}</p>
            <p style={{ fontSize: '0.68rem', color: '#A09080', fontFamily: 'Jost, sans-serif' }}>{user.email}</p>
            {user.role === 'admin' && (
              <span style={{ display: 'inline-block', marginTop: '8px', padding: '2px 10px', background: '#C9A96E', color: '#2C2416', fontSize: '0.6rem', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>ADMIN</span>
            )}
          </div>

          {[
            { id: 'overview', icon: User, label: 'Overview' },
            { id: 'orders', icon: Package, label: 'My Orders' },
            { id: 'profile', icon: Edit3, label: 'Edit Profile' },
            { id: 'addresses', icon: MapPin, label: 'Addresses' },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id as any)}
              style={{ width: '100%', padding: '13px 18px', background: activeTab === item.id ? '#F0E8DC' : 'transparent', border: 'none', borderLeft: activeTab === item.id ? '3px solid #C9A96E' : '3px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.78rem', fontFamily: 'Jost, sans-serif', color: activeTab === item.id ? '#2C2416' : '#8B7355', textAlign: 'left' }}>
              <item.icon size={14} />{item.label}
            </button>
          ))}

          {user.role === 'admin' && (
            <Link href="/admin" style={{ width: '100%', padding: '13px 18px', background: 'transparent', border: 'none', borderLeft: '3px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.78rem', fontFamily: 'Jost, sans-serif', color: '#C9A96E', textDecoration: 'none' }}>
              ⚙️ Admin Dashboard
            </Link>
          )}

          <button onClick={handleLogout} style={{ width: '100%', padding: '13px 18px', background: 'transparent', border: 'none', borderTop: '1px solid #E8DDD0', borderLeft: '3px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.78rem', fontFamily: 'Jost, sans-serif', color: '#8B7355', marginTop: '8px' }}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>

        {/* ── Content ── */}
        <div>
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#2C2416', marginBottom: '24px' }}>Account Overview</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                {[
                  { label: 'Total Orders', value: orders.length, icon: Package },
                  { label: 'Total Spent', value: `EGP ${totalSpent.toLocaleString()}`, icon: Flame },
                ].map(stat => (
                  <div key={stat.label} style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', padding: '20px', textAlign: 'center' }}>
                    <stat.icon size={20} style={{ color: '#C9A96E', margin: '0 auto 10px' }} />
                    <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#2C2416', marginBottom: '4px' }}>{stat.value}</p>
                    <p style={{ fontSize: '0.62rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{stat.label}</p>
                  </div>
                ))}
              </div>

              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#2C2416', marginBottom: '16px' }}>Recent Orders</h3>
              {ordersLoading && <p style={{ fontSize: '0.875rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>Loading orders…</p>}
              {!ordersLoading && orders.length === 0 && (
                <div style={{ padding: '32px', background: '#FDF9F5', border: '1px solid #E8DDD0', textAlign: 'center' }}>
                  <Package size={32} style={{ color: '#C4B5A5', marginBottom: '12px' }} />
                  <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#4A3728', marginBottom: '8px' }}>No orders yet</p>
                  <p style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '16px' }}>Your orders will appear here once you place one.</p>
                  <Link href="/shop" style={{ fontSize: '0.7rem', color: '#4A3728', fontFamily: 'Jost, sans-serif', borderBottom: '1px solid #4A3728', textDecoration: 'none' }}>Browse the collection →</Link>
                </div>
              )}
              {orders.slice(0, 3).map(o => (
                <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #F0E8DC', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '0.85rem', fontWeight: 500, color: '#2C2416', marginBottom: '2px' }}>{o.orderNumber}</p>
                    <p style={{ fontSize: '0.73rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>
                      {new Date(o.createdAt).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric' })} · {o.items.length} item{o.items.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ fontSize: '0.68rem', padding: '3px 10px', background: '#F0E8DC', color: STATUS_COLOR[o.orderStatus] || '#8B7355', fontFamily: 'Jost, sans-serif', textTransform: 'capitalize' }}>{o.orderStatus}</span>
                    <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1rem', color: '#2C2416' }}>EGP {o.total.toLocaleString()}</span>
                  </div>
                </div>
              ))}
              {orders.length > 3 && (
                <button onClick={() => setActiveTab('orders')} style={{ marginTop: '12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', textDecoration: 'underline' }}>
                  View all {orders.length} orders →
                </button>
              )}
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#2C2416', marginBottom: '24px' }}>My Orders</h2>
              {ordersLoading && <p style={{ fontSize: '0.875rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>Loading orders…</p>}
              {!ordersLoading && orders.length === 0 && (
                <div style={{ padding: '48px', background: '#FDF9F5', border: '1px solid #E8DDD0', textAlign: 'center' }}>
                  <Package size={40} style={{ color: '#C4B5A5', marginBottom: '16px' }} />
                  <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#4A3728', marginBottom: '8px' }}>No orders yet</p>
                  <Link href="/shop" style={{ fontSize: '0.8rem', color: '#4A3728', fontFamily: 'Jost, sans-serif', textDecoration: 'none', borderBottom: '1px solid #4A3728' }}>Start shopping →</Link>
                </div>
              )}
              {orders.map(o => (
                <div key={o._id} style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', padding: '20px 22px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: '#2C2416', marginBottom: '3px' }}>{o.orderNumber}</p>
                      <p style={{ fontSize: '0.73rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>
                        {new Date(o.createdAt).toLocaleDateString('en-EG', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: '#2C2416', marginBottom: '3px' }}>EGP {o.total.toLocaleString()}</p>
                      <span style={{ fontSize: '0.68rem', padding: '3px 10px', background: '#F0E8DC', color: STATUS_COLOR[o.orderStatus] || '#8B7355', fontFamily: 'Jost, sans-serif', textTransform: 'capitalize' }}>{o.orderStatus}</span>
                    </div>
                  </div>
                  {/* Items */}
                  <div style={{ borderTop: '1px solid #F0E8DC', paddingTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {o.items.map((item, i) => (
                      <span key={i} style={{ fontSize: '0.75rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif' }}>
                        {item.name} ×{item.quantity}{i < o.items.length - 1 ? ',' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#2C2416', marginBottom: '24px' }}>Edit Profile</h2>
              <div style={{ display: 'grid', gap: '18px', maxWidth: '480px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase' as const, color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>Full Name</label>
                  <input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                    style={{ width: '100%', padding: '12px 16px', border: '1px solid #E8DDD0', background: '#FDF9F5', outline: 'none', fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase' as const, color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>Email Address</label>
                  <input value={user.email} disabled
                    style={{ width: '100%', padding: '12px 16px', border: '1px solid #E8DDD0', background: '#F0E8DC', outline: 'none', fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#8B7355', cursor: 'not-allowed' }} />
                  <p style={{ fontSize: '0.68rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', marginTop: '4px' }}>Email cannot be changed</p>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase' as const, color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>Phone Number</label>
                  <input value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="+20 1xx xxx xxxx"
                    style={{ width: '100%', padding: '12px 16px', border: '1px solid #E8DDD0', background: '#FDF9F5', outline: 'none', fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }} />
                </div>
                <button onClick={saveProfile} disabled={profileSaving}
                  style={{ padding: '13px', background: profileSaving ? '#C4B5A5' : '#4A3728', color: '#FAF7F2', border: 'none', cursor: profileSaving ? 'wait' : 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase' as const, fontFamily: 'Jost, sans-serif' }}>
                  {profileSaving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {/* ADDRESSES */}
          {activeTab === 'addresses' && (
            <div>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#2C2416', marginBottom: '24px' }}>Saved Addresses</h2>
              <div style={{ background: '#F0E8DC', padding: '32px', textAlign: 'center', border: '2px dashed #C4B5A5' }}>
                <MapPin size={28} style={{ color: '#C4B5A5', marginBottom: '12px' }} />
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', color: '#4A3728', marginBottom: '8px' }}>No saved addresses</p>
                <p style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Addresses saved during checkout will appear here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
