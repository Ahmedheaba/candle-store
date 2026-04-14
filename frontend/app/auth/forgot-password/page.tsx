'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Flame, ArrowLeft, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 2rem' }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Flame size={18} style={{ color: '#C9A96E' }} />
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 400, color: '#2C2416', letterSpacing: '0.12em' }}>LUMIÈRE</span>
            </div>
          </Link>
        </div>

        {sent ? (
          /* ── Success state ── */
          <div style={{ textAlign: 'center' }}>
            <CheckCircle size={48} style={{ color: '#9BAE9B', marginBottom: '20px' }} />
            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 400, color: '#2C2416', marginBottom: '12px' }}>
              Check your inbox
            </h1>
            <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', lineHeight: 1.7, marginBottom: '32px' }}>
              If an account exists for <strong style={{ color: '#4A3728' }}>{email}</strong>, you'll receive a password reset link within a few minutes.
            </p>
            <Link href="/auth/login"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', textDecoration: 'none' }}>
              <ArrowLeft size={13} /> Back to Sign In
            </Link>
          </div>
        ) : (
          /* ── Form state ── */
          <>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '8px' }}>
                Account Recovery
              </p>
              <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#2C2416' }}>
                Forgot Password?
              </h1>
              <p style={{ fontSize: '0.825rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginTop: '10px', lineHeight: 1.6 }}>
                Enter your email and we'll send you a reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '18px' }}>
              <div>
                <label style={lStyle}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                  style={iStyle}
                />
              </div>
              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '14px', background: loading ? '#C4B5A5' : '#4A3728', color: '#FAF7F2', border: 'none', cursor: loading ? 'wait' : 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500 }}>
                {loading ? 'Sending…' : 'Send Reset Link'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '24px' }}>
              <Link href="/auth/login"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', textDecoration: 'none' }}>
                <ArrowLeft size={13} /> Back to Sign In
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
