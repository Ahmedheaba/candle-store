'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { MOCK_PRODUCTS } from '@/lib/mockData';
import type { Product, Order } from '@/types';

// ─── Products hook with API + mock fallback ───────────────────────────────────
interface UseProductsOptions {
  category?: string;
  search?: string;
  sort?: string;
  featured?: boolean;
  limit?: number;
}

export function useProducts(options: UseProductsOptions = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (options.category) params.set('category', options.category);
      if (options.search) params.set('search', options.search);
      if (options.sort) params.set('sort', options.sort);
      if (options.featured) params.set('featured', 'true');
      if (options.limit) params.set('limit', String(options.limit));

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products);
      setTotal(data.total);
    } catch {
      // Fallback to mock data
      let mock = [...MOCK_PRODUCTS];
      if (options.category) mock = mock.filter(p => p.category === options.category);
      if (options.featured) mock = mock.filter(p => p.isFeatured);
      if (options.search) {
        const q = options.search.toLowerCase();
        mock = mock.filter(p => p.name.toLowerCase().includes(q) || (p.scent || '').toLowerCase().includes(q));
      }
      if (options.limit) mock = mock.slice(0, options.limit);
      setProducts(mock);
      setTotal(mock.length);
    } finally {
      setLoading(false);
    }
  }, [options.category, options.search, options.sort, options.featured, options.limit]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  return { products, loading, error, total, refetch: fetchProducts };
}

// ─── Single product hook ──────────────────────────────────────────────────────
export function useProduct(slug: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    const fetch = async () => {
      setLoading(true);
      try {
        const [{ data: pd }, { data: rd }] = await Promise.all([
          api.get(`/products/${slug}`),
          api.get(`/products/${slug}/related`),
        ]);
        setProduct(pd.product);
        setRelated(rd.products);
      } catch {
        // Fallback to mock
        const mock = MOCK_PRODUCTS.find(p => p.slug === slug) || null;
        setProduct(mock);
        setRelated(MOCK_PRODUCTS.filter(p => p.category === mock?.category && p._id !== mock?._id).slice(0, 4));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [slug]);

  return { product, related, loading };
}

// ─── My orders hook ───────────────────────────────────────────────────────────
export function useMyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/orders/my');
        setOrders(data.orders);
      } catch {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return { orders, loading };
}

// ─── Discount code validator ──────────────────────────────────────────────────
const LOCAL_CODES: Record<string, { type: 'percent' | 'fixed'; value: number }> = {
  LUMIERE10: { type: 'percent', value: 10 },
  WELCOME15: { type: 'percent', value: 15 },
  SUMMER20: { type: 'percent', value: 20 },
  FREESHIP: { type: 'fixed', value: 50 },
};

export async function validateDiscountCode(code: string, subtotal: number) {
  try {
    const { data } = await api.post('/discounts/validate', { code, subtotal });
    return data;
  } catch (err: any) {
    // Fallback to local
    const local = LOCAL_CODES[code.toUpperCase()];
    if (!local) return { success: false, message: 'Invalid discount code' };
    const discountAmount = local.type === 'percent' ? subtotal * (local.value / 100) : local.value;
    return {
      success: true,
      discount: { code: code.toUpperCase(), type: local.type, value: local.value, discountAmount },
    };
  }
}
