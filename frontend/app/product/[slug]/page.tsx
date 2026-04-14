'use client';
import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { ShoppingBag, Heart, Star, Minus, Plus, ChevronRight, Flame, Clock, Leaf, Package } from 'lucide-react';
import { useCartStore, useWishlistStore } from '@/store';
import ProductCard from '@/components/product/ProductCard';
import { MOCK_PRODUCTS } from '@/lib/mockData';
import api from '@/lib/api';
import type { Product } from '@/types';
import toast from 'react-hot-toast';

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);

  const { addItem, toggleCart } = useCartStore();
  const { toggle, has } = useWishlistStore();

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    setProduct(null);
    setActiveImg(0);

    const load = async () => {
      try {
        const [prodRes, relRes] = await Promise.all([
          api.get(`/products/${slug}`),
          api.get(`/products/${slug}/related`),
        ]);
        setProduct(prodRes.data.product);
        setRelated(relRes.data.products || []);
      } catch (err: any) {
        if (err.response?.status === 404) {
          // Product not in DB — try mock data
          const mock = MOCK_PRODUCTS.find(p => p.slug === slug) || null;
          if (mock) {
            setProduct(mock);
            setRelated(MOCK_PRODUCTS.filter(p => p.category === mock.category && p._id !== mock._id).slice(0, 4));
          } else {
            setNotFound(true);
          }
        } else {
          // Network/server error — try mock fallback before giving up
          const mock = MOCK_PRODUCTS.find(p => p.slug === slug) || null;
          if (mock) {
            setProduct(mock);
            setRelated(MOCK_PRODUCTS.filter(p => p.category === mock.category && p._id !== mock._id).slice(0, 4));
          } else {
            setNotFound(true);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, qty);
    toast.success(`${product.name} added to cart`);
    toggleCart();
  };

  // Loading skeleton
  if (loading) return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '60px 2rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '64px' }}>
        <div>
          <div className="skeleton" style={{ aspectRatio: '1/1', width: '100%', marginBottom: '16px' }} />
          <div style={{ display: 'flex', gap: '10px' }}>
            {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ width: '80px', height: '80px' }} />)}
          </div>
        </div>
        <div style={{ paddingTop: '8px' }}>
          {[60, 220, 80, 140, 100, 100].map((w, i) => (
            <div key={i} className="skeleton" style={{ height: i === 1 ? '44px' : '14px', width: `${w}%`, marginBottom: '18px', borderRadius: '2px' }} />
          ))}
        </div>
      </div>
    </div>
  );

  // Not found state — clean page instead of Next.js error
  if (notFound || !product) return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '100px 2rem', textAlign: 'center' }}>
      <Flame size={40} style={{ color: '#C9A96E', marginBottom: '20px' }} />
      <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>Product not found</p>
      <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#2C2416', marginBottom: '16px' }}>
        This product doesn't exist
      </h1>
      <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '32px' }}>
        It may have been removed or the link is incorrect.
      </p>
      <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '13px 32px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
        Back to Shop
      </Link>
    </div>
  );

  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;
  const isWished = has(product._id);

  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
      {/* Breadcrumb */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.7rem', fontFamily: 'Jost, sans-serif', color: '#8B7355' }}>
          <Link href="/" style={{ color: '#8B7355', textDecoration: 'none' }}>Home</Link>
          <ChevronRight size={12} />
          <Link href="/shop" style={{ color: '#8B7355', textDecoration: 'none' }}>Shop</Link>
          <ChevronRight size={12} />
          <Link href={`/shop?category=${product.category}`} style={{ color: '#8B7355', textDecoration: 'none', textTransform: 'capitalize' }}>{product.category}</Link>
          <ChevronRight size={12} />
          <span style={{ color: '#4A3728' }}>{product.name}</span>
        </div>
      </div>

      {/* Main */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px 2rem 80px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '64px' }}>

        {/* Images */}
        <div>
          <div style={{ position: 'relative', aspectRatio: '1/1', overflow: 'hidden', marginBottom: '16px', background: '#F0E8DC' }}>
            <img src={product.images[activeImg]?.url || product.images[0]?.url}
              alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.3s' }} />
            {discount > 0 && (
              <div style={{ position: 'absolute', top: '16px', left: '16px', background: '#4A3728', color: '#FAF7F2', padding: '4px 12px', fontSize: '0.65rem', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>
                -{discount}% OFF
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div style={{ display: 'flex', gap: '10px' }}>
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  style={{ width: '80px', height: '80px', overflow: 'hidden', border: `2px solid ${activeImg === i ? '#4A3728' : 'transparent'}`, cursor: 'pointer', padding: 0, flexShrink: 0 }}>
                  <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ paddingTop: '8px' }}>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>{product.category}</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 400, color: '#2C2416', lineHeight: 1.1, marginBottom: '16px' }}>{product.name}</h1>

          {product.averageRating > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', gap: '2px' }}>
                {[1, 2, 3, 4, 5].map(s => <Star key={s} size={14} fill={s <= Math.round(product.averageRating) ? '#C9A96E' : '#E8DDD0'} stroke="none" />)}
              </div>
              <span style={{ fontSize: '0.75rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{product.averageRating.toFixed(1)} ({product.reviewCount} reviews)</span>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '24px' }}>
            <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: '#2C2416' }}>EGP {product.price.toLocaleString()}</span>
            {product.comparePrice && (
              <span style={{ fontSize: '1rem', color: '#C4B5A5', textDecoration: 'line-through', fontFamily: 'Jost, sans-serif' }}>EGP {product.comparePrice.toLocaleString()}</span>
            )}
          </div>

          <p style={{ fontSize: '0.9rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.8, marginBottom: '28px' }}>{product.description}</p>

          {/* Specs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '32px' }}>
            {[
              product.scent && { icon: Flame, label: 'Scent', value: product.scent },
              product.burnTime && { icon: Clock, label: 'Burn Time', value: product.burnTime },
              product.material && { icon: Leaf, label: 'Material', value: product.material },
              { icon: Package, label: 'Stock', value: product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock' },
            ].filter(Boolean).map((spec: any) => (
              <div key={spec.label} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 14px', background: '#F0E8DC' }}>
                <spec.icon size={14} style={{ color: '#C9A96E', marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '2px' }}>{spec.label}</p>
                  <p style={{ fontSize: '0.8rem', color: '#2C2416', fontFamily: 'Jost, sans-serif' }}>{spec.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Qty + Add to cart */}
          <div style={{ display: 'flex', gap: '14px', marginBottom: '14px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #E8DDD0' }}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: '44px', height: '44px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3728' }}>
                <Minus size={14} />
              </button>
              <span style={{ width: '44px', textAlign: 'center', fontSize: '0.9rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }}>{qty}</span>
              <button onClick={() => setQty(qty + 1)} style={{ width: '44px', height: '44px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3728' }}>
                <Plus size={14} />
              </button>
            </div>
            <button onClick={handleAddToCart} disabled={product.stock === 0}
              style={{ flex: 1, minWidth: '200px', padding: '14px 28px', background: product.stock === 0 ? '#C4B5A5' : '#4A3728', color: '#FAF7F2', border: 'none', cursor: product.stock === 0 ? 'default' : 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <ShoppingBag size={16} />
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <button onClick={() => { toggle(product._id); toast.success(isWished ? 'Removed from wishlist' : 'Saved to wishlist'); }}
            style={{ width: '100%', padding: '12px', border: '1px solid #E8DDD0', background: 'transparent', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', color: '#4A3728', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '28px' }}>
            <Heart size={15} fill={isWished ? '#C9A96E' : 'none'} stroke={isWished ? '#C9A96E' : '#4A3728'} />
            {isWished ? 'Saved to Wishlist' : 'Save to Wishlist'}
          </button>

          {product.tags && product.tags.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '28px' }}>
              {product.tags.map(tag => (
                <span key={tag} style={{ padding: '4px 12px', border: '1px solid #E8DDD0', fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{tag}</span>
              ))}
            </div>
          )}

          <div style={{ background: '#F0E8DC', padding: '18px 22px' }}>
            {['🚚 Free shipping on orders over EGP 500', '📦 Ships within 2-3 business days', '🔄 14-day easy returns', '🔒 Secure checkout — Instapay or COD'].map(p => (
              <p key={p} style={{ fontSize: '0.75rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', marginBottom: '7px', lineHeight: 1.5 }}>{p}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div style={{ background: '#F0E8DC', padding: '64px 2rem' }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px' }}>You May Also Like</p>
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#2C2416' }}>Related Products</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '24px' }}>
              {related.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
