'use client';
import { useEffect } from 'react';
import { useAuthStore, useCartStore } from '@/store';

export default function CartSync() {
  const { user } = useAuthStore();
  const { loadFromDB } = useCartStore();

  useEffect(() => {
    // If user is already logged in (token in localStorage from previous session)
    // load their saved cart from the DB
    if (user) {
      loadFromDB().catch(() => {});
    }
  }, [user]);

  return null; // renders nothing
}
