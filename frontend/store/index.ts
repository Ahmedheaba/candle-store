'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, CartItem, Product } from '@/types';
import api from '@/lib/api';

/* ─── Auth store ─────────────────────────────────────────────────────────── */
interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        if (typeof window !== 'undefined') localStorage.setItem('token', token);
        set({ user, token });
      },
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          // Wipe the other stores from localStorage so the next user
          // starts with a completely clean cart and wishlist.
          localStorage.removeItem('cart-store');
          localStorage.removeItem('wishlist-store');
        }
        set({ user: null, token: null });
        // Reset in-memory state immediately (affects the current render cycle)
        useCartStore.setState({ items: [], isOpen: false });
        useWishlistStore.setState({ ids: [] });
      },
      updateUser: (user) => set({ user }),
    }),
    { name: 'auth-store', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
);

/* ─── Cart store ─────────────────────────────────────────────────────────── */
interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (product: Product, quantity?: number, variant?: string) => void;
  removeItem: (productId: string, variant?: string) => void;
  updateQuantity: (productId: string, quantity: number, variant?: string) => void;
  clearCart: () => void;
  toggleCart: () => void;
  total: () => number;
  count: () => number;
  // DB sync helpers
  loadFromDB: () => Promise<void>;
  syncToDB: () => Promise<void>;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (product, quantity = 1, variant) => {
        set((state) => {
          const existing = state.items.find(
            i => i.product._id === product._id && i.variant === variant
          );
          if (existing) {
            return {
              items: state.items.map(i =>
                i.product._id === product._id && i.variant === variant
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, { product, quantity, variant }] };
        });
        // Background sync to DB if logged in
        if (typeof window !== 'undefined' && localStorage.getItem('token')) {
          get().syncToDB().catch(() => { });
        }
      },

      removeItem: (productId, variant) => {
        set((s) => ({
          items: s.items.filter(
            i => !(i.product._id === productId && i.variant === variant)
          ),
        }));
        if (typeof window !== 'undefined' && localStorage.getItem('token')) {
          api.delete(`/cart/remove/${productId}`).catch(() => { });
        }
      },

      updateQuantity: (productId, quantity, variant) => {
        if (quantity <= 0) { get().removeItem(productId, variant); return; }
        set((s) => ({
          items: s.items.map(i =>
            i.product._id === productId && i.variant === variant ? { ...i, quantity } : i
          ),
        }));
        if (typeof window !== 'undefined' && localStorage.getItem('token')) {
          api.put('/cart/update', { productId, quantity, variant }).catch(() => { });
        }
      },

      clearCart: () => {
        set({ items: [] });
        if (typeof window !== 'undefined' && localStorage.getItem('token')) {
          api.delete('/cart/clear').catch(() => { });
        }
      },

      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),
      total: () => get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      // Load cart from DB (called on login)
      loadFromDB: async () => {
        try {
          const { data } = await api.get('/cart');
          if (data.cart?.length) {
            // Convert DB format to store format
            const items: CartItem[] = data.cart
              .filter((c: any) => c.product)
              .map((c: any) => ({
                product: c.product,
                quantity: c.quantity,
                variant: c.variant,
              }));
            set({ items });
          }
        } catch { /* silently fail */ }
      },

      // Push current localStorage cart to DB (called on login to merge)
      syncToDB: async () => {
        const items = get().items;
        if (!items.length) return;
        try {
          await api.post('/cart/sync', {
            items: items.map(i => ({
              productId: i.product._id,
              quantity: i.quantity,
              variant: i.variant,
            })),
          });
        } catch { /* silently fail */ }
      },
    }),
    { name: 'cart-store' }
  )
);

/* ─── Wishlist store ─────────────────────────────────────────────────────── */
interface WishlistState {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set((s) => ({
          ids: s.ids.includes(id) ? s.ids.filter(x => x !== id) : [...s.ids, id],
        })),
      has: (id) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
    }),
    { name: 'wishlist-store', partialize: (s) => ({ ids: s.ids }) }
  )
);
