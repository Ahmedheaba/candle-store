'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import { MOCK_PRODUCTS } from '@/lib/mockData';
import api from '@/lib/api';
import type { Product } from '@/types';

function ShopContent() {
  const searchParams = useSearchParams();
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch real products from API, fall back to mock if API unreachable
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category) params.set('category', category);
        if (search) params.set('search', search);
        if (sort) params.set('sort', sort);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        params.set('limit', '100');
        const { data } = await api.get(`/products?${params.toString()}`);
        setProducts(data.products || []);
      } catch {
        // Backend not running — use mock data
        let mock = [...MOCK_PRODUCTS];
        if (category) mock = mock.filter(p => p.category === category);
        if (search) {
          const q = search.toLowerCase();
          mock = mock.filter(p =>
            p.name.toLowerCase().includes(q) ||
            (p.scent || '').toLowerCase().includes(q) ||
            (p.tags || []).some(t => t.toLowerCase().includes(q))
          );
        }
        if (minPrice) mock = mock.filter(p => p.price >= Number(minPrice));
        if (maxPrice) mock = mock.filter(p => p.price <= Number(maxPrice));
        setProducts(mock);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, search, sort, minPrice, maxPrice]);

  const cats = [
    { value: '', label: 'All Products' },
    { value: 'candles', label: 'Candles' },
    { value: 'concrete', label: 'Concrete' },
    { value: 'accessories', label: 'Accessories' },
    { value: 'bundles', label: 'Bundles' },
  ];

  const activeFilters = [
    category && { label: category, clear: () => setCategory('') },
    search && { label: `"${search}"`, clear: () => setSearch('') },
    minPrice && { label: `Min EGP ${minPrice}`, clear: () => setMinPrice('') },
    maxPrice && { label: `Max EGP ${maxPrice}`, clear: () => setMaxPrice('') },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 2rem 80px' }}>
      {/* Header */}
      <div style={{ marginBottom: '48px' }}>
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px' }}>Browse</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 400, color: '#2C2416', marginBottom: '4px' }}>
          {category ? category.charAt(0).toUpperCase() + category.slice(1) : 'All Products'}
        </h1>
        <p style={{ fontSize: '0.8rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>
          {loading ? 'Loading…' : `${products.length} product${products.length !== 1 ? 's' : ''}`}
        </p>
      </div>

      {/* Search + Sort */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1 1 280px', display: 'flex', border: '1px solid #E8DDD0' }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '0 12px', color: '#C4B5A5' }}><Search size={15} /></div>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search candles, scents…"
            style={{ flex: 1, padding: '11px 0', background: 'transparent', border: 'none', outline: 'none', fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' }} />
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)}
          style={{ padding: '11px 14px', border: '1px solid #E8DDD0', background: '#FDF9F5', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', outline: 'none', cursor: 'pointer' }}>
          <option value="newest">Newest</option>
          <option value="popular">Most Popular</option>
          <option value="rating">Top Rated</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
        <button onClick={() => setFiltersOpen(!filtersOpen)}
          style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '11px 18px', border: '1px solid #E8DDD0', background: filtersOpen ? '#4A3728' : '#FDF9F5', color: filtersOpen ? '#FAF7F2' : '#4A3728', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'Jost, sans-serif' }}>
          <SlidersHorizontal size={14} /> Filters
        </button>
      </div>

      {/* Filters panel */}
      {filtersOpen && (
        <div style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', padding: '24px', marginBottom: '28px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '24px' }}>
          <div>
            <p style={{ fontSize: '0.62rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px', fontWeight: 500 }}>Category</p>
            {cats.map(c => (
              <label key={c.value} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', cursor: 'pointer' }}>
                <input type="radio" name="cat" checked={category === c.value} onChange={() => setCategory(c.value)} style={{ accentColor: '#4A3728' }} />
                <span style={{ fontSize: '0.84rem', fontFamily: 'Jost, sans-serif', color: category === c.value ? '#2C2416' : '#8B7355' }}>{c.label}</span>
              </label>
            ))}
          </div>
          <div>
            <p style={{ fontSize: '0.62rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '10px', fontWeight: 500 }}>Price (EGP)</p>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)}
                style={{ width: '80px', padding: '7px 10px', border: '1px solid #E8DDD0', background: 'transparent', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', outline: 'none', color: '#2C2416' }} />
              <span style={{ color: '#C4B5A5' }}>—</span>
              <input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
                style={{ width: '80px', padding: '7px 10px', border: '1px solid #E8DDD0', background: 'transparent', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', outline: 'none', color: '#2C2416' }} />
            </div>
          </div>
        </div>
      )}

      {/* Active filters */}
      {activeFilters.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {activeFilters.map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', background: '#F0E8DC', fontSize: '0.73rem', fontFamily: 'Jost, sans-serif', color: '#4A3728' }}>
              {f.label}
              <button onClick={f.clear} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B7355', display: 'flex', padding: 0 }}><X size={11} /></button>
            </div>
          ))}
          <button onClick={() => { setCategory(''); setSearch(''); setMinPrice(''); setMaxPrice(''); }}
            style={{ fontSize: '0.73rem', fontFamily: 'Jost, sans-serif', color: '#8B7355', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
            Clear all
          </button>
        </div>
      )}

      {/* Category tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #E8DDD0', marginBottom: '36px', overflowX: 'auto' }}>
        {cats.map(c => (
          <button key={c.value} onClick={() => setCategory(c.value)}
            style={{ padding: '11px 22px', background: 'none', border: 'none', borderBottom: category === c.value ? '2px solid #4A3728' : '2px solid transparent', cursor: 'pointer', fontSize: '0.73rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', color: category === c.value ? '#2C2416' : '#8B7355', whiteSpace: 'nowrap', marginBottom: '-1px' }}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '28px' }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ background: '#FDF9F5' }}>
              <div className="skeleton" style={{ aspectRatio: '3/4', width: '100%' }} />
              <div style={{ padding: '16px 4px' }}>
                <div className="skeleton" style={{ height: '10px', width: '60%', marginBottom: '8px', borderRadius: '2px' }} />
                <div className="skeleton" style={{ height: '18px', width: '80%', marginBottom: '10px', borderRadius: '2px' }} />
                <div className="skeleton" style={{ height: '16px', width: '40%', borderRadius: '2px' }} />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#4A3728', marginBottom: '8px' }}>No products found</p>
          <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Try adjusting your filters</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '28px' }}>
          {products.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div style={{ padding: '80px', textAlign: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#4A3728' }}>Loading…</div>}>
      <ShopContent />
    </Suspense>
  );
}