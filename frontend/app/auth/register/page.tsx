'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Flame, Check } from 'lucide-react';
import { useAuthStore } from '@/store';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const strength = form.password.length >= 8
    ? (form.password.match(/[A-Z]/) && form.password.match(/[0-9]/) ? 'strong' : 'medium')
    : form.password.length > 0 ? 'weak' : '';
  const strengthColors: Record<string, string> = { weak: '#e74c3c', medium: '#C9A96E', strong: '#9BAE9B' };
  const strengthColor = strengthColors[strength] || '#E8DDD0';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { name: form.name, email: form.email, password: form.password });
      setAuth(data.user, data.token);
      toast.success(`Welcome to Lumière, ${data.user.name}!`);
      router.push('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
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
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Flame size={18} style={{ color: '#C9A96E' }} />
              <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 400, color: '#2C2416', letterSpacing: '0.12em' }}>LUMIÈRE</span>
            </div>
          </Link>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginTop: '20px' }}>Join the community</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: '#2C2416', marginTop: '4px' }}>Create Account</h1>
        </div>

        {/* Perks */}
        <div style={{ background: '#F0E8DC', padding: '14px 18px', marginBottom: '24px', display: 'grid', gap: '7px' }}>
          {['Early access to new collections', 'Exclusive member discounts', 'Order tracking & history'].map(perk => (
            <div key={perk} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Check size={12} style={{ color: '#C9A96E', flexShrink: 0 }} />
              <span style={{ fontSize: '0.78rem', fontFamily: 'Jost, sans-serif', color: '#5C4A38' }}>{perk}</span>
            </div>
          ))}
        </div>

        {/* Google button */}
        <GoogleSignInButton label="Sign up with Google" redirect="/" />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
          <div style={{ flex: 1, height: '1px', background: '#E8DDD0' }} />
          <span style={{ fontSize: '0.7rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>or register with email</span>
          <div style={{ flex: 1, height: '1px', background: '#E8DDD0' }} />
        </div>

        {/* Email/password form */}
        <form onSubmit={handleRegister} style={{ display: 'grid', gap: '16px' }}>
          <div>
            <label style={lStyle}>Full Name</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} required placeholder="Your name" style={iStyle} />
          </div>
          <div>
            <label style={lStyle}>Email Address</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)} required placeholder="your@email.com" style={iStyle} />
          </div>
          <div>
            <label style={lStyle}>Password</label>
            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)} required placeholder="Min 6 characters" style={{ ...iStyle, paddingRight: '48px' }} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#C4B5A5' }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {strength && (
              <div style={{ marginTop: '6px' }}>
                <div style={{ height: '3px', background: '#E8DDD0', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%', height: '100%', background: strengthColor, transition: 'all 0.3s' }} />
                </div>
                <p style={{ fontSize: '0.62rem', color: strengthColor, fontFamily: 'Jost, sans-serif', marginTop: '3px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{strength} password</p>
              </div>
            )}
          </div>
          <div>
            <label style={lStyle}>Confirm Password</label>
            <input type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)} required placeholder="Repeat password"
              style={{ ...iStyle, borderColor: form.confirm && form.confirm !== form.password ? '#e74c3c' : '#E8DDD0' }} />
          </div>
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '14px', background: loading ? '#C4B5A5' : '#4A3728', color: '#FAF7F2', border: 'none', cursor: loading ? 'wait' : 'pointer', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500, marginTop: '4px' }}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.8rem', fontFamily: 'Jost, sans-serif', color: '#8B7355', marginTop: '24px' }}>
          Already have an account?{' '}
          <Link href="/auth/login" style={{ color: '#4A3728', fontWeight: 500, textDecoration: 'none', borderBottom: '1px solid #4A3728' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
