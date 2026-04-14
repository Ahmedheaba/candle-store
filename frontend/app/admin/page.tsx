'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Package, Users, ShoppingBag, TrendingUp, Plus, Edit, Trash2,
  BarChart2, Tag, X, Check, AlertTriangle, RefreshCw, ChevronDown
} from 'lucide-react';
import { useAuthStore } from '@/store';
import api from '@/lib/api';
import ImageUploader from '@/components/ui/ImageUploader';
import toast from 'react-hot-toast';

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface Product {
  _id: string; name: string; slug: string; category: string;
  price: number; comparePrice?: number; stock: number;
  averageRating: number; isFeatured: boolean; isActive: boolean;
  images: { url: string }[];
  description: string; shortDescription?: string;
  scent?: string; burnTime?: string; material?: string; tags?: string[];
}
interface User { _id: string; name: string; email: string; role: string; createdAt: string; }
interface Order {
  _id: string; orderNumber: string; orderStatus: string; total: number;
  createdAt: string; user?: { name: string; email: string }; guestEmail?: string;
  items: { name: string; quantity: number }[];
}
interface Discount {
  _id: string; code: string; type: 'percent' | 'fixed'; value: number;
  minOrder: number; maxUses: number | null; usedCount: number; isActive: boolean;
}

/* ─── Shared styles ──────────────────────────────────────────────────────── */
const th: React.CSSProperties = { padding: '11px 14px', textAlign: 'left', fontSize: '0.6rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', fontWeight: 500, background: '#FAF7F2', borderBottom: '1px solid #E8DDD0' };
const td: React.CSSProperties = { padding: '12px 14px', fontSize: '0.82rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', borderBottom: '1px solid #F0E8DC', verticalAlign: 'middle' };
const inp: React.CSSProperties = { width: '100%', padding: '9px 12px', border: '1px solid #E8DDD0', background: '#FAF7F2', fontFamily: 'Jost, sans-serif', fontSize: '0.82rem', color: '#2C2416', outline: 'none' };
const lbl: React.CSSProperties = { display: 'block', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '5px' };
const btnPrimary: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 18px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' };
const btnDanger: React.CSSProperties = { ...btnPrimary, background: '#c0392b' };
const btnGhost: React.CSSProperties = { ...btnPrimary, background: 'transparent', color: '#8B7355', border: '1px solid #E8DDD0' };

const STATUS_COLOR: Record<string, string> = { pending: '#C9A96E', confirmed: '#8B7355', processing: '#8B7355', shipped: '#9BAE9B', delivered: '#5a8a5a', cancelled: '#c0392b' };

/* ─── Empty product form ─────────────────────────────────────────────────── */
const EMPTY_PRODUCT = { name: '', category: 'candles', price: '', comparePrice: '', stock: '', description: '', shortDescription: '', scent: '', burnTime: '', material: '', tags: '', imageUrl: '', isFeatured: false };

/* ═══════════════════════════════════════════════════════════════════════════ */
export default function AdminPage() {
  const { user } = useAuthStore();
  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'customers' | 'promos'>('overview');

  /* overview */
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  /* products */
  const [products, setProducts] = useState<Product[]>([]);
  const [prodLoading, setProdLoading] = useState(false);
  const [showProdModal, setShowProdModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState({ ...EMPTY_PRODUCT });
  const [prodSaving, setProdSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  /* users */
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  /* orders */
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  /* promos */
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [promoLoading, setPromoLoading] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoForm, setPromoForm] = useState({ code: '', type: 'percent', value: '', minOrder: '0', maxUses: '' });
  const [promoSaving, setPromoSaving] = useState(false);

  /* ── fetch helpers ──────────────────────────────────────────────────────── */
  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.stats);
      setRecentOrders(data.recentOrders || []);
    } catch { toast.error('Could not load stats'); }
  }, []);

  const fetchProducts = useCallback(async () => {
    setProdLoading(true);
    try {
      const { data } = await api.get('/products?limit=100&isActive=all');
      setProducts(data.products || []);
    } catch { toast.error('Could not load products'); }
    finally { setProdLoading(false); }
  }, []);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const { data } = await api.get('/users');
      setUsers(data.users || []);
    } catch { toast.error('Could not load users'); }
    finally { setUsersLoading(false); }
  }, []);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders || []);
    } catch { toast.error('Could not load orders'); }
    finally { setOrdersLoading(false); }
  }, []);

  const fetchDiscounts = useCallback(async () => {
    setPromoLoading(true);
    try {
      const { data } = await api.get('/discounts');
      setDiscounts(data.discounts || []);
    } catch { toast.error('Could not load promo codes'); }
    finally { setPromoLoading(false); }
  }, []);

  useEffect(() => { if (tab === 'overview') fetchStats(); }, [tab]);
  useEffect(() => { if (tab === 'products') fetchProducts(); }, [tab]);
  useEffect(() => { if (tab === 'customers') fetchUsers(); }, [tab]);
  useEffect(() => { if (tab === 'orders') fetchOrders(); }, [tab]);
  useEffect(() => { if (tab === 'promos') fetchDiscounts(); }, [tab]);

  /* ── product save (create or update) ───────────────────────────────────── */
  const openAddProduct = () => { setEditingProduct(null); setProdForm({ ...EMPTY_PRODUCT }); setShowProdModal(true); };
  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdForm({
      name: p.name, category: p.category, price: String(p.price),
      comparePrice: p.comparePrice ? String(p.comparePrice) : '',
      stock: String(p.stock), description: p.description,
      shortDescription: p.shortDescription || '', scent: p.scent || '',
      burnTime: p.burnTime || '', material: p.material || '',
      tags: (p.tags || []).join(', '),
      imageUrl: p.images?.[0]?.url || '', isFeatured: p.isFeatured,
    });
    setShowProdModal(true);
  };

  const saveProduct = async () => {
    if (!prodForm.name || !prodForm.price || !prodForm.description) {
      toast.error('Name, price, and description are required'); return;
    }
    setProdSaving(true);
    const payload = {
      name: prodForm.name.trim(),
      category: prodForm.category,
      price: Number(prodForm.price),
      comparePrice: prodForm.comparePrice ? Number(prodForm.comparePrice) : undefined,
      stock: Number(prodForm.stock) || 0,
      description: prodForm.description.trim(),
      shortDescription: prodForm.shortDescription.trim(),
      scent: prodForm.scent.trim(),
      burnTime: prodForm.burnTime.trim(),
      material: prodForm.material.trim(),
      tags: prodForm.tags.split(',').map(t => t.trim()).filter(Boolean),
      isFeatured: prodForm.isFeatured,
      isActive: true,
      images: prodForm.imageUrl ? [{ url: prodForm.imageUrl.trim(), isPrimary: true }] : [],
    };
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setShowProdModal(false);
      fetchProducts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally { setProdSaving(false); }
  };

  const deleteProduct = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      setDeleteConfirm(null);
      fetchProducts();
    } catch { toast.error('Failed to delete product'); }
  };

  /* ── order status update ────────────────────────────────────────────────── */
  const updateOrderStatus = async (id: string, status: string) => {
    try {
      await api.put(`/orders/${id}/status`, { orderStatus: status });
      toast.success('Order updated');
      fetchOrders();
    } catch { toast.error('Failed to update order'); }
  };

  /* ── promo code save ────────────────────────────────────────────────────── */
  const savePromo = async () => {
    if (!promoForm.code || !promoForm.value) { toast.error('Code and value are required'); return; }
    setPromoSaving(true);
    try {
      await api.post('/discounts', {
        code: promoForm.code.toUpperCase().trim(),
        type: promoForm.type,
        value: Number(promoForm.value),
        minOrder: Number(promoForm.minOrder) || 0,
        maxUses: promoForm.maxUses ? Number(promoForm.maxUses) : null,
        isActive: true,
      });
      toast.success('Promo code created');
      setShowPromoModal(false);
      setPromoForm({ code: '', type: 'percent', value: '', minOrder: '0', maxUses: '' });
      fetchDiscounts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create promo');
    } finally { setPromoSaving(false); }
  };

  const togglePromo = async (id: string) => {
    try {
      await api.put(`/discounts/${id}/toggle`);
      fetchDiscounts();
    } catch { toast.error('Failed to toggle promo'); }
  };

  /* ── access guard ───────────────────────────────────────────────────────── */
  if (!user || user.role !== 'admin') return (
    <div style={{ maxWidth: '500px', margin: '80px auto', textAlign: 'center', padding: '0 2rem' }}>
      <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: '#2C2416', marginBottom: '12px' }}>Access Denied</p>
      <Link href="/" style={{ color: '#4A3728', fontFamily: 'Jost, sans-serif', fontSize: '0.875rem' }}>← Back to Home</Link>
    </div>
  );

  const TABS = [
    { id: 'overview', icon: BarChart2, label: 'Overview' },
    { id: 'products', icon: Package, label: 'Products' },
    { id: 'orders', icon: ShoppingBag, label: 'Orders' },
    { id: 'customers', icon: Users, label: 'Customers' },
    { id: 'promos', icon: Tag, label: 'Promo Codes' },
  ];

  /* ════════════════════ RENDER ════════════════════════════════════════════ */
  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 2rem 80px' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <p style={{ fontSize: '0.6rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>Admin Panel</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', fontWeight: 400, color: '#2C2416' }}>Dashboard</h1>
        </div>
        <Link href="/" style={{ fontSize: '0.7rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', textDecoration: 'none' }}>← View Store</Link>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #E8DDD0', marginBottom: '36px', overflowX: 'auto', gap: 0 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '11px 22px', background: 'none', border: 'none', borderBottom: tab === t.id ? '2px solid #4A3728' : '2px solid transparent', cursor: 'pointer', fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', color: tab === t.id ? '#2C2416' : '#8B7355', whiteSpace: 'nowrap', marginBottom: '-1px' }}>
            <t.icon size={13} /> {t.label}
          </button>
        ))}
      </div>

      {/* ══════════════ OVERVIEW ══════════════════════════════════════════════ */}
      {tab === 'overview' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '18px', marginBottom: '36px' }}>
            {[
              { label: 'Revenue', value: stats ? `EGP ${stats.revenue?.toLocaleString()}` : '—', icon: TrendingUp, color: '#C9A96E' },
              { label: 'Orders', value: stats?.totalOrders ?? '—', icon: ShoppingBag, color: '#8B7355' },
              { label: 'Products', value: stats?.totalProducts ?? '—', icon: Package, color: '#9BAE9B' },
              { label: 'Customers', value: stats?.totalUsers ?? '—', icon: Users, color: '#C4B5A5' },
            ].map(s => (
              <div key={s.label} style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', padding: '22px', borderTop: `3px solid ${s.color}` }}>
                <s.icon size={20} style={{ color: s.color, marginBottom: '14px' }} />
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.9rem', color: '#2C2416', marginBottom: '3px' }}>{String(s.value)}</p>
                <p style={{ fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{s.label}</p>
              </div>
            ))}
          </div>
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: '#2C2416', marginBottom: '16px' }}>Recent Orders</h3>
          <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>{['Order', 'Customer', 'Total', 'Status'].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
              <tbody>
                {recentOrders.length === 0 && <tr><td colSpan={4} style={{ ...td, textAlign: 'center', color: '#C4B5A5', padding: '32px' }}>No orders yet</td></tr>}
                {recentOrders.map(o => (
                  <tr key={o._id}>
                    <td style={td}>{o.orderNumber}</td>
                    <td style={td}>{o.user?.name || o.guestEmail || 'Guest'}</td>
                    <td style={{ ...td, fontFamily: 'Cormorant Garamond, serif' }}>EGP {o.total?.toLocaleString()}</td>
                    <td style={td}><span style={{ padding: '3px 10px', fontSize: '0.65rem', fontFamily: 'Jost, sans-serif', color: STATUS_COLOR[o.orderStatus] || '#8B7355', background: '#F0E8DC', textTransform: 'capitalize' }}>{o.orderStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════ PRODUCTS ══════════════════════════════════════════════ */}
      {tab === 'products' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416' }}>
              Products {!prodLoading && `(${products.length})`}
            </h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={fetchProducts} style={btnGhost}><RefreshCw size={13} /> Refresh</button>
              <button onClick={openAddProduct} style={btnPrimary}><Plus size={13} /> Add Product</button>
            </div>
          </div>

          {prodLoading ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', fontSize: '0.875rem' }}>Loading products…</div>
          ) : (
            <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Product', 'Category', 'Price', 'Stock', 'Featured', 'Actions'].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
                <tbody>
                  {products.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: '#C4B5A5', padding: '32px' }}>No products found</td></tr>}
                  {products.map(p => (
                    <tr key={p._id} style={{ opacity: p.isActive === false ? 0.45 : 1 }}>
                      <td style={{ ...td, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {p.images?.[0]?.url
                          ? <img src={p.images[0].url} alt={p.name} style={{ width: '40px', height: '48px', objectFit: 'cover', flexShrink: 0 }} />
                          : <div style={{ width: '40px', height: '48px', background: '#F0E8DC', flexShrink: 0 }} />}
                        <span style={{ fontWeight: 400, color: '#2C2416' }}>{p.name}</span>
                      </td>
                      <td style={td}><span style={{ padding: '2px 8px', background: '#F0E8DC', fontSize: '0.65rem', textTransform: 'capitalize', fontFamily: 'Jost, sans-serif', color: '#8B7355' }}>{p.category}</span></td>
                      <td style={{ ...td, fontFamily: 'Cormorant Garamond, serif', fontSize: '0.95rem' }}>
                        EGP {p.price.toLocaleString()}
                        {p.comparePrice && <span style={{ marginLeft: '6px', color: '#C4B5A5', textDecoration: 'line-through', fontSize: '0.78rem', fontFamily: 'Jost, sans-serif' }}>{p.comparePrice.toLocaleString()}</span>}
                      </td>
                      <td style={{ ...td, color: p.stock <= 5 ? '#C9A96E' : '#4A3728', fontWeight: p.stock <= 5 ? 500 : 300 }}>{p.stock}</td>
                      <td style={td}>
                        {p.isFeatured
                          ? <span style={{ color: '#C9A96E', fontSize: '0.72rem', fontFamily: 'Jost, sans-serif' }}>★ Yes</span>
                          : <span style={{ color: '#C4B5A5', fontSize: '0.72rem', fontFamily: 'Jost, sans-serif' }}>No</span>}
                      </td>
                      <td style={td}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button onClick={() => openEditProduct(p)} style={{ padding: '5px 12px', background: '#F0E8DC', border: 'none', cursor: 'pointer', fontSize: '0.65rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Edit size={12} /> Edit
                          </button>
                          <button onClick={() => setDeleteConfirm(p._id)} style={{ padding: '5px 12px', background: '#fff0f0', border: 'none', cursor: 'pointer', fontSize: '0.65rem', fontFamily: 'Jost, sans-serif', color: '#c0392b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ══════════════ ORDERS ════════════════════════════════════════════════ */}
      {tab === 'orders' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416' }}>All Orders {!ordersLoading && `(${orders.length})`}</h3>
            <button onClick={fetchOrders} style={btnGhost}><RefreshCw size={13} /> Refresh</button>
          </div>
          {ordersLoading ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>Loading orders…</div>
          ) : (
            <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Order #', 'Customer', 'Date', 'Total', 'Payment', 'Status'].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
                <tbody>
                  {orders.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: '#C4B5A5', padding: '32px' }}>No orders yet</td></tr>}
                  {orders.map(o => (
                    <tr key={o._id}>
                      <td style={{ ...td, fontWeight: 500, color: '#2C2416' }}>{o.orderNumber}</td>
                      <td style={td}>{o.user?.name || o.guestEmail || 'Guest'}</td>
                      <td style={{ ...td, color: '#8B7355', fontSize: '0.75rem' }}>{new Date(o.createdAt).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td style={{ ...td, fontFamily: 'Cormorant Garamond, serif', fontSize: '0.95rem' }}>EGP {o.total?.toLocaleString()}</td>
                      <td style={td}>
                        <select
                          defaultValue={o.orderStatus}
                          onChange={e => updateOrderStatus(o._id, e.target.value)}
                          style={{ padding: '4px 8px', border: '1px solid #E8DDD0', background: '#FAF7F2', fontSize: '0.72rem', fontFamily: 'Jost, sans-serif', color: STATUS_COLOR[o.orderStatus] || '#4A3728', outline: 'none', cursor: 'pointer' }}>
                          {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                            <option key={s} value={s} style={{ color: '#2C2416' }}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td style={td}><span style={{ padding: '3px 10px', fontSize: '0.65rem', fontFamily: 'Jost, sans-serif', color: STATUS_COLOR[o.orderStatus] || '#8B7355', background: '#F0E8DC', textTransform: 'capitalize' }}>{o.orderStatus}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ══════════════ CUSTOMERS ═════════════════════════════════════════════ */}
      {tab === 'customers' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416' }}>Customers {!usersLoading && `(${users.length})`}</h3>
            <button onClick={fetchUsers} style={btnGhost}><RefreshCw size={13} /> Refresh</button>
          </div>
          {usersLoading ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>Loading users…</div>
          ) : (
            <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Name', 'Email', 'Role', 'Joined'].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
                <tbody>
                  {users.length === 0 && <tr><td colSpan={4} style={{ ...td, textAlign: 'center', color: '#C4B5A5', padding: '32px' }}>No users found</td></tr>}
                  {users.map(u => (
                    <tr key={u._id}>
                      <td style={{ ...td, fontWeight: 400, color: '#2C2416' }}>{u.name}</td>
                      <td style={{ ...td, color: '#5C4A38' }}>{u.email}</td>
                      <td style={td}>
                        <span style={{ padding: '2px 9px', background: u.role === 'admin' ? '#2C2416' : '#F0E8DC', color: u.role === 'admin' ? '#C9A96E' : '#8B7355', fontSize: '0.62rem', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif', textTransform: 'uppercase' }}>{u.role}</span>
                      </td>
                      <td style={{ ...td, color: '#8B7355', fontSize: '0.75rem' }}>{new Date(u.createdAt).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ══════════════ PROMO CODES ═══════════════════════════════════════════ */}
      {tab === 'promos' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416' }}>Promo Codes {!promoLoading && `(${discounts.length})`}</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={fetchDiscounts} style={btnGhost}><RefreshCw size={13} /> Refresh</button>
              <button onClick={() => setShowPromoModal(true)} style={btnPrimary}><Plus size={13} /> New Code</button>
            </div>
          </div>
          {promoLoading ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>Loading…</div>
          ) : (
            <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Code', 'Discount', 'Min Order', 'Uses', 'Status', 'Toggle'].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
                <tbody>
                  {discounts.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: '#C4B5A5', padding: '32px' }}>No promo codes yet</td></tr>}
                  {discounts.map(d => (
                    <tr key={d._id} style={{ opacity: d.isActive ? 1 : 0.5 }}>
                      <td style={{ ...td, fontWeight: 500, color: '#2C2416', letterSpacing: '0.08em' }}>{d.code}</td>
                      <td style={{ ...td, color: '#C9A96E', fontWeight: 500 }}>{d.type === 'percent' ? `${d.value}% off` : `EGP ${d.value} off`}</td>
                      <td style={td}>{d.minOrder > 0 ? `EGP ${d.minOrder}` : 'None'}</td>
                      <td style={td}>{d.usedCount} / {d.maxUses ?? '∞'}</td>
                      <td style={td}>
                        <span style={{ padding: '3px 10px', fontSize: '0.65rem', fontFamily: 'Jost, sans-serif', background: d.isActive ? '#e8f5e8' : '#F0E8DC', color: d.isActive ? '#5a8a5a' : '#c0392b' }}>
                          {d.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td style={td}>
                        <button onClick={() => togglePromo(d._id)}
                          style={{ padding: '5px 12px', background: d.isActive ? '#fff0f0' : '#F0E8DC', border: 'none', cursor: 'pointer', fontSize: '0.65rem', fontFamily: 'Jost, sans-serif', color: d.isActive ? '#c0392b' : '#4A3728' }}>
                          {d.isActive ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ══════════════ PRODUCT MODAL ═════════════════════════════════════════ */}
      {showProdModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(44,36,22,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={e => e.target === e.currentTarget && setShowProdModal(false)}>
          <div style={{ background: '#FAF7F2', width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', padding: '36px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#2C2416' }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowProdModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B7355' }}><X size={20} /></button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {/* Name */}
              <div style={{ gridColumn: '1/-1' }}>
                <label style={lbl}>Product Name *</label>
                <input value={prodForm.name} onChange={e => setProdForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Amber Dusk" style={inp} />
              </div>
              {/* Category */}
              <div>
                <label style={lbl}>Category *</label>
                <select value={prodForm.category} onChange={e => setProdForm(f => ({ ...f, category: e.target.value }))} style={{ ...inp, cursor: 'pointer' }}>
                  {['candles', 'concrete', 'accessories', 'bundles'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {/* Price */}
              <div>
                <label style={lbl}>Price (EGP) *</label>
                <input type="number" value={prodForm.price} onChange={e => setProdForm(f => ({ ...f, price: e.target.value }))} placeholder="280" style={inp} />
              </div>
              {/* Compare price */}
              <div>
                <label style={lbl}>Compare Price (EGP)</label>
                <input type="number" value={prodForm.comparePrice} onChange={e => setProdForm(f => ({ ...f, comparePrice: e.target.value }))} placeholder="350 (optional)" style={inp} />
              </div>
              {/* Stock */}
              <div>
                <label style={lbl}>Stock Quantity</label>
                <input type="number" value={prodForm.stock} onChange={e => setProdForm(f => ({ ...f, stock: e.target.value }))} placeholder="24" style={inp} />
              </div>
              {/* Description */}
              <div style={{ gridColumn: '1/-1' }}>
                <label style={lbl}>Description *</label>
                <textarea value={prodForm.description} onChange={e => setProdForm(f => ({ ...f, description: e.target.value }))} rows={3} placeholder="Full product description…" style={{ ...inp, resize: 'vertical' }} />
              </div>
              {/* Short description */}
              <div style={{ gridColumn: '1/-1' }}>
                <label style={lbl}>Short Description</label>
                <input value={prodForm.shortDescription} onChange={e => setProdForm(f => ({ ...f, shortDescription: e.target.value }))} placeholder="e.g. Warm amber & sandalwood — 45hr burn" style={inp} />
              </div>
              {/* Image Upload */}
              <div style={{ gridColumn: '1/-1' }}>
                <ImageUploader
                  value={prodForm.imageUrl}
                  onChange={url => setProdForm(f => ({ ...f, imageUrl: url }))}
                  label="Product Image"
                />
              </div>
              {/* Candle-specific */}
              <div>
                <label style={lbl}>Scent</label>
                <input value={prodForm.scent} onChange={e => setProdForm(f => ({ ...f, scent: e.target.value }))} placeholder="Amber & Sandalwood" style={inp} />
              </div>
              <div>
                <label style={lbl}>Burn Time</label>
                <input value={prodForm.burnTime} onChange={e => setProdForm(f => ({ ...f, burnTime: e.target.value }))} placeholder="45 hours" style={inp} />
              </div>
              <div>
                <label style={lbl}>Material</label>
                <input value={prodForm.material} onChange={e => setProdForm(f => ({ ...f, material: e.target.value }))} placeholder="Natural Soy Wax" style={inp} />
              </div>
              <div>
                <label style={lbl}>Tags (comma separated)</label>
                <input value={prodForm.tags} onChange={e => setProdForm(f => ({ ...f, tags: e.target.value }))} placeholder="warm, earthy, bestseller" style={inp} />
              </div>
              {/* Featured */}
              <div style={{ gridColumn: '1/-1', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input type="checkbox" id="featured" checked={prodForm.isFeatured} onChange={e => setProdForm(f => ({ ...f, isFeatured: e.target.checked }))} style={{ accentColor: '#4A3728', width: '16px', height: '16px' }} />
                <label htmlFor="featured" style={{ ...lbl, marginBottom: 0, cursor: 'pointer' }}>Show as Featured Product</label>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '28px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowProdModal(false)} style={btnGhost}>Cancel</button>
              <button onClick={saveProduct} disabled={prodSaving} style={{ ...btnPrimary, opacity: prodSaving ? 0.6 : 1 }}>
                <Check size={13} /> {prodSaving ? 'Saving…' : editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ DELETE CONFIRM MODAL ══════════════════════════════════ */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(44,36,22,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#FAF7F2', padding: '36px', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
            <AlertTriangle size={32} style={{ color: '#C9A96E', marginBottom: '16px' }} />
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416', marginBottom: '10px' }}>Delete Product?</h3>
            <p style={{ fontSize: '0.82rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '24px' }}>This will hide the product from the store. This action can be undone by contacting support.</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button onClick={() => setDeleteConfirm(null)} style={btnGhost}>Cancel</button>
              <button onClick={() => deleteProduct(deleteConfirm)} style={btnDanger}><Trash2 size={13} /> Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ PROMO MODAL ═══════════════════════════════════════════ */}
      {showPromoModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(44,36,22,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={e => e.target === e.currentTarget && setShowPromoModal(false)}>
          <div style={{ background: '#FAF7F2', width: '100%', maxWidth: '460px', padding: '36px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#2C2416' }}>New Promo Code</h2>
              <button onClick={() => setShowPromoModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B7355' }}><X size={20} /></button>
            </div>

            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <label style={lbl}>Code *</label>
                <input value={promoForm.code} onChange={e => setPromoForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="e.g. SAVE20" style={inp} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={lbl}>Discount Type *</label>
                  <select value={promoForm.type} onChange={e => setPromoForm(f => ({ ...f, type: e.target.value as any }))} style={{ ...inp, cursor: 'pointer' }}>
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (EGP)</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Value *</label>
                  <input type="number" value={promoForm.value} onChange={e => setPromoForm(f => ({ ...f, value: e.target.value }))} placeholder={promoForm.type === 'percent' ? '15' : '50'} style={inp} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={lbl}>Min Order (EGP)</label>
                  <input type="number" value={promoForm.minOrder} onChange={e => setPromoForm(f => ({ ...f, minOrder: e.target.value }))} placeholder="0" style={inp} />
                </div>
                <div>
                  <label style={lbl}>Max Uses (blank = unlimited)</label>
                  <input type="number" value={promoForm.maxUses} onChange={e => setPromoForm(f => ({ ...f, maxUses: e.target.value }))} placeholder="∞" style={inp} />
                </div>
              </div>
              {/* Preview */}
              {promoForm.code && promoForm.value && (
                <div style={{ background: '#F0E8DC', padding: '12px 16px', borderLeft: '3px solid #C9A96E' }}>
                  <p style={{ fontSize: '0.75rem', fontFamily: 'Jost, sans-serif', color: '#4A3728' }}>
                    Code <strong>{promoForm.code}</strong> gives <strong>{promoForm.type === 'percent' ? `${promoForm.value}%` : `EGP ${promoForm.value}`}</strong> off
                    {Number(promoForm.minOrder) > 0 && ` on orders over EGP ${promoForm.minOrder}`}
                    {promoForm.maxUses && ` · max ${promoForm.maxUses} uses`}
                  </p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '28px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowPromoModal(false)} style={btnGhost}>Cancel</button>
              <button onClick={savePromo} disabled={promoSaving} style={{ ...btnPrimary, opacity: promoSaving ? 0.6 : 1 }}>
                <Check size={13} /> {promoSaving ? 'Creating…' : 'Create Code'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
