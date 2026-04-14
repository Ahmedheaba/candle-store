import { ProductGridSkeleton } from '@/components/ui/Skeletons';
import { Flame } from 'lucide-react';

export default function Loading() {
  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 2rem 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', padding: '32px 0 48px' }}>
        <Flame size={18} style={{ color: '#C9A96E', animation: 'flameDance 1.5s ease-in-out infinite' }} />
        <span style={{ fontSize: '0.7rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Loading</span>
      </div>
      <ProductGridSkeleton count={8} />
    </div>
  );
}
