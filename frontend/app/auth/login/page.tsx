'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Flame } from 'lucide-react';
import { useAuthStore, useCartStore } from '@/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';

function LoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get('redirect') || '/';
  const { setAuth } = useAuthStore();
  const { syncToDB, loadFromDB } = useCartStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.token);
      // Merge localStorage cart into DB, then load the merged result
      await syncToDB();
      await loadFromDB();
      toast.success(`Welcome back, ${data.user.name}`);
      router.push(redirect);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const iStyle = { width: '100%', padding: '13px 16px', border: '1px solid #E8DDD0', background: '#FDF9F5', outline: 'none', fontSize: '0.875rem', fontFamily: 'Jost, sans-serif', color: '#2C2416' };
  const lStyle = { display: 'block' as const, fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase' as const, color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' };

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
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginTop: '20px' }}>Sign in to your account</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#2C2416', marginTop: '4px' }}>Welcome Back</h1>
        </div>

        {/* Google button */}
        <GoogleSignInButton label="Continue with Google" redirect={redirect} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
          <div style={{ flex: 1, height: '1px', background: '#E8DDD0' }} />
          <span style={{ fontSize: '0.7rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>or sign in with email</span>
          <div style={{ flex: 1, height: '1px', background: '#E8DDD0' }} />
        </div>

        {/* Email/password form */}
        <form onSubmit={handleLogin} style={{ display: 'grid', gap: '18px' }}>
          <div>
            <label style={lStyle}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="your@email.com" style={iStyle} />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
              <label style={lStyle}>Password</label>
              <Link href="/auth/forgot-password"
                style={{ fontSize: '0.68rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', textDecoration: 'none' }}>
                Forgot password?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" style={{ ...iStyle, paddingRight: '48px' }} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#C4B5A5' }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '14px', background: loading ? '#C4B5A5' : '#4A3728', color: '#FAF7F2', border: 'none', cursor: loading ? 'wait' : 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500 }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#8B7355', marginTop: '24px' }}>
          Don't have an account?{' '}
          <Link href="/auth/register" style={{ color: '#4A3728', fontWeight: 500, textDecoration: 'none', borderBottom: '1px solid #4A3728' }}>Create one</Link>
        </p>
        <p style={{ textAlign: 'center', fontSize: '0.75rem', fontFamily: 'Jost, sans-serif', color: '#C4B5A5', marginTop: '8px' }}>
          <Link href="/checkout" style={{ color: '#C4B5A5', textDecoration: 'none' }}>Continue as guest →</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={null}><LoginContent /></Suspense>;
}
