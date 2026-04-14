'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, ArrowRight, Trash2 } from 'lucide-react';
import { useWishlistStore } from '@/store';
import { MOCK_PRODUCTS } from '@/lib/mockData';
import ProductCard from '@/components/product/ProductCard';
import api from '@/lib/api';
import type { Product } from '@/types';

export default function WishlistPage() {
  const { ids, toggle } = useWishlistStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  // mounted guard — wait for Zustand to rehydrate from localStorage before reading ids
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    // Don't run until Zustand has rehydrated (mounted=true)
    if (!mounted) return;

    const fetchWishlist = async () => {
      setLoading(true);

      if (ids.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      try {
        // Fetch all products from the API
        const { data } = await api.get('/products?limit=200');
        const all: Product[] = data.products || [];

        // Match by _id (real DB products)
        const matched = all.filter(p => ids.includes(p._id));

        // Also catch any mock IDs that might still be in the store
        // by matching against mock data as a fallback
        const mockMatched = MOCK_PRODUCTS.filter(p =>
          ids.includes(p._id) && !matched.find(m => m._id === p._id)
        );

        setProducts([...matched, ...mockMatched]);
      } catch {
        // API down — filter mock data by saved IDs
        setProducts(MOCK_PRODUCTS.filter(p => ids.includes(p._id)));
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [mounted, ids]);

  // During SSR / before rehydration, show skeleton
  if (!mounted) {
    return (
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 2rem 80px' }}>
        <div style={{ marginBottom: '48px' }}>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>Saved Items</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416' }}>Your Wishlist</h1>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '28px' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ background: '#FDF9F5' }}>
              <div className="skeleton" style={{ aspectRatio: '3/4', width: '100%' }} />
              <div style={{ padding: '16px 4px' }}>
                <div className="skeleton" style={{ height: '12px', width: '60%', marginBottom: '8px', borderRadius: '2px' }} />
                <div className="skeleton" style={{ height: '18px', width: '80%', borderRadius: '2px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 2rem 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>Saved Items</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416' }}>
            Your Wishlist
          </h1>
        </div>
        {products.length > 0 && (
          <p style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>
            {products.length} item{products.length !== 1 ? 's' : ''} saved
          </p>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '28px' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ background: '#FDF9F5' }}>
              <div className="skeleton" style={{ aspectRatio: '3/4', width: '100%' }} />
              <div style={{ padding: '16px 4px' }}>
                <div className="skeleton" style={{ height: '12px', width: '60%', marginBottom: '8px', borderRadius: '2px' }} />
                <div className="skeleton" style={{ height: '18px', width: '80%', borderRadius: '2px' }} />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Heart size={52} style={{ color: '#C4B5A5', margin: '0 auto 20px' }} />
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#4A3728', marginBottom: '8px' }}>
            Your wishlist is empty
          </p>
          <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '32px' }}>
            Save items you love and come back to them anytime
          </p>
          <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 36px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
            Explore Collection <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '28px' }}>
          {products.map(p => (
            <div key={p._id} style={{ position: 'relative' }}>
              <ProductCard product={p} />
              {/* Remove from wishlist button */}
              <button
                onClick={() => toggle(p._id)}
                title="Remove from wishlist"
                style={{ position: 'absolute', top: '50px', right: '8px', width: '30px', height: '30px', background: 'rgba(253,249,245,0.95)', border: '1px solid #E8DDD0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
                <Trash2 size={13} style={{ color: '#c0392b' }} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
