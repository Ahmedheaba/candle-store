'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const GOOGLE_SVG = (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"/>
    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"/>
    <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"/>
    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"/>
  </svg>
);

// Inner component — only rendered client-side after mount, inside the provider
function GoogleButtonInner({ label, redirect }: { label: string; redirect: string }) {
  // Dynamic import of useGoogleLogin to avoid SSR issues
  const [GoogleLogin, setGoogleLogin] = useState<any>(null);
  const { setAuth } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load the hook dynamically after mount
    import('@react-oauth/google').then(mod => {
      setGoogleLogin(() => mod.useGoogleLogin);
    });
  }, []);

  if (!GoogleLogin) {
    return (
      <button disabled style={{ width: '100%', padding: '13px', border: '1px solid #E8DDD0', background: '#FDF9F5', cursor: 'wait', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#C4B5A5', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        {GOOGLE_SVG} {label}
      </button>
    );
  }

  return <GoogleLoginWrapper label={label} redirect={redirect} setAuth={setAuth} router={router} loading={loading} setLoading={setLoading} />;
}

// Separate component to call the hook at top level
function GoogleLoginWrapper({ label, redirect, setAuth, router, loading, setLoading }: any) {
  const { useGoogleLogin } = require('@react-oauth/google');

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse: any) => {
      setLoading(true);
      try {
        const { data } = await api.post('/auth/google', { credential: tokenResponse.access_token });
        setAuth(data.user, data.token);
        toast.success(`Welcome, ${data.user.name}!`);
        router.push(redirect);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Google sign-in failed. Please try again.');
      } finally {
        setLoading(false);
      }
    },
    onError: () => toast.error('Google sign-in was cancelled or failed.'),
  });

  return (
    <button onClick={() => login()} disabled={loading}
      style={{ width: '100%', padding: '13px', border: '1px solid #E8DDD0', background: loading ? '#F0E8DC' : '#FDF9F5', cursor: loading ? 'wait' : 'pointer', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: 'background 0.2s' }}
      onMouseEnter={e => !loading && (e.currentTarget.style.background = '#F0E8DC')}
      onMouseLeave={e => !loading && (e.currentTarget.style.background = '#FDF9F5')}>
      {GOOGLE_SVG}
      {loading ? 'Signing in…' : label}
    </button>
  );
}

interface Props {
  label?: string;
  redirect?: string;
}

export default function GoogleSignInButton({ label = 'Continue with Google', redirect = '/' }: Props) {
  const [mounted, setMounted] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
  const isConfigured = clientId && clientId !== 'your_google_client_id_here';

  useEffect(() => { setMounted(true); }, []);

  // Show static button during SSR
  if (!mounted) {
    return (
      <button style={{ width: '100%', padding: '13px', border: '1px solid #E8DDD0', background: '#FDF9F5', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#4A3728', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        {GOOGLE_SVG} {label}
      </button>
    );
  }

  if (!isConfigured) {
    return (
      <button disabled title="Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to .env.local to enable"
        style={{ width: '100%', padding: '13px', border: '1px solid #E8DDD0', background: '#F0E8DC', cursor: 'not-allowed', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#C4B5A5', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        {GOOGLE_SVG} {label} (setup required)
      </button>
    );
  }

  return <GoogleButtonInner label={label} redirect={redirect} />;
}
