'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Flame, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';

function ResetPasswordContent() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') || '';
  const { setAuth } = useAuthStore();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const iStyle: React.CSSProperties = {
    width: '100%', padding: '13px 16px', border: '1px solid #E8DDD0',
    background: '#FDF9F5', outline: 'none', fontSize: '0.875rem',
    fontFamily: 'Jost, sans-serif', color: '#2C2416',
  };
  const lStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.65rem', letterSpacing: '0.15em',
    textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif',
    marginBottom: '6px',
  };

  if (!token) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 2rem', textAlign: 'center' }}>
        <div>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: '#2C2416', marginBottom: '12px' }}>Invalid Reset Link</p>
          <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '24px' }}>
            This link is missing a token. Please request a new one.
          </p>
          <Link href="/auth/forgot-password"
            style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#4A3728', fontFamily: 'Jost, sans-serif', textDecoration: 'none', borderBottom: '1px solid #4A3728', paddingBottom: '2px' }}>
            Request New Link
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setAuth(data.user, data.token);
      setDone(true);
      toast.success('Password reset successfully!');
      setTimeout(() => router.push('/'), 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 2rem' }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={18} style={{ color: '#C9A96E' }} />
            <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 400, color: '#2C2416', letterSpacing: '0.12em' }}>LUMIÈRE</span>
          </Link>
        </div>

        {done ? (
          <div style={{ textAlign: 'center' }}>
            <CheckCircle size={48} style={{ color: '#9BAE9B', marginBottom: '20px' }} />
            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: '#2C2416', marginBottom: '12px' }}>
              Password Updated
            </h1>
            <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>
              You're now signed in. Redirecting…
            </p>
          </div>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>
                Account Recovery
              </p>
              <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#2C2416' }}>
                Set New Password
              </h1>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '18px' }}>
              <div>
                <label style={lStyle}>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    placeholder="at least 6 characters"
                    style={{ ...iStyle, paddingRight: '48px' }}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#C4B5A5' }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label style={lStyle}>Confirm Password</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  required
                  placeholder="repeat your password"
                  style={{
                    ...iStyle,
                    borderColor: confirm && confirm !== password ? '#c0392b' : '#E8DDD0',
                  }}
                />
                {confirm && confirm !== password && (
                  <p style={{ fontSize: '0.72rem', color: '#c0392b', fontFamily: 'Jost, sans-serif', marginTop: '4px' }}>
                    Passwords don't match
                  </p>
                )}
              </div>
              <button type="submit" disabled={loading || (!!confirm && confirm !== password)}
                style={{ width: '100%', padding: '14px', background: loading ? '#C4B5A5' : '#4A3728', color: '#FAF7F2', border: 'none', cursor: loading ? 'wait' : 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500, opacity: (!!confirm && confirm !== password) ? 0.5 : 1 }}>
                {loading ? 'Updating…' : 'Reset Password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={null}><ResetPasswordContent /></Suspense>;
}
