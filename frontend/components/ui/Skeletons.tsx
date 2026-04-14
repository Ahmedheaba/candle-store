export function ProductCardSkeleton() {
  return (
    <div style={{ background: '#FDF9F5' }}>
      <div className="skeleton" style={{ aspectRatio: '3/4', width: '100%' }} />
      <div style={{ padding: '16px 4px' }}>
        <div className="skeleton" style={{ height: '10px', width: '60px', marginBottom: '8px', borderRadius: '2px' }} />
        <div className="skeleton" style={{ height: '18px', width: '80%', marginBottom: '10px', borderRadius: '2px' }} />
        <div className="skeleton" style={{ height: '12px', width: '55%', marginBottom: '12px', borderRadius: '2px' }} />
        <div className="skeleton" style={{ height: '18px', width: '100px', borderRadius: '2px' }} />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '28px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div style={{ marginBottom: '48px' }}>
      <div className="skeleton" style={{ height: '10px', width: '80px', marginBottom: '12px', borderRadius: '2px' }} />
      <div className="skeleton" style={{ height: '40px', width: '260px', marginBottom: '8px', borderRadius: '2px' }} />
      <div className="skeleton" style={{ height: '12px', width: '100px', borderRadius: '2px' }} />
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '64px' }}>
      <div>
        <div className="skeleton" style={{ aspectRatio: '1/1', width: '100%', marginBottom: '16px' }} />
        <div style={{ display: 'flex', gap: '10px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton" style={{ width: '80px', height: '80px' }} />
          ))}
        </div>
      </div>
      <div style={{ paddingTop: '8px' }}>
        <div className="skeleton" style={{ height: '10px', width: '80px', marginBottom: '14px', borderRadius: '2px' }} />
        <div className="skeleton" style={{ height: '48px', width: '75%', marginBottom: '16px', borderRadius: '2px' }} />
        <div className="skeleton" style={{ height: '14px', width: '180px', marginBottom: '24px', borderRadius: '2px' }} />
        <div className="skeleton" style={{ height: '36px', width: '140px', marginBottom: '28px', borderRadius: '2px' }} />
        <div style={{ display: 'grid', gap: '8px', marginBottom: '32px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton" style={{ height: '14px', width: '100%', borderRadius: '2px' }} />
          ))}
        </div>
        <div className="skeleton" style={{ height: '52px', width: '100%', borderRadius: '2px' }} />
      </div>
    </div>
  );
}
