'use client';
import Link from 'next/link';
import { ArrowRight, Flame, Leaf, Heart, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div style={{ background: '#FAF7F2' }}>

      {/* HERO */}
      <section style={{ position: 'relative', height: '70vh', minHeight: '480px', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <img src="https://images.unsplash.com/photo-1542621334-a254cf47733d?w=1600&q=85" alt="Our story"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(44,36,22,0.82) 0%, rgba(44,36,22,0.3) 70%)' }} />
        </div>
        <div style={{ position: 'relative', maxWidth: '1400px', margin: '0 auto', padding: '0 2rem', width: '100%' }}>
          <div style={{ maxWidth: '520px' }}>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: '#C9A96E', fontFamily: 'Jost, sans-serif', marginBottom: '18px' }}>Our Story</p>
            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.4rem, 6vw, 4.5rem)', fontWeight: 300, color: '#FAF7F2', lineHeight: 1.08, marginBottom: '24px' }}>
              Made with intention.<br /><em style={{ fontStyle: 'italic', color: '#C9A96E' }}>Lit with love.</em>
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'rgba(250,247,242,0.72)', fontFamily: 'Jost, sans-serif', lineHeight: 1.75, maxWidth: '420px' }}>
              Lumière began in a small Cairo apartment — a kitchen table, a melting pot, and an obsession with beautiful things.
            </p>
          </div>
        </div>
      </section>

      {/* ORIGIN STORY */}
      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '88px 2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '72px', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '16px' }}>How it began</p>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 400, color: '#2C2416', lineHeight: 1.2, marginBottom: '28px' }}>
              A candle lit in a moment of stillness
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.85, marginBottom: '20px' }}>
              In 2021, our founder Dina lit a candle during a power cut in Maadi and realised — the scent was wrong, the burn was uneven, and the vessel was forgettable. She decided to make something better.
            </p>
            <p style={{ fontSize: '0.9rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.85, marginBottom: '20px' }}>
              Six months of experimentation later, Lumière was born. Every formula tested dozens of times. Every fragrance sourced with intention. Every concrete piece cast by hand in our Cairo studio.
            </p>
            <p style={{ fontSize: '0.9rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.85 }}>
              Today we make candles and concrete objects that invite slowness — objects that ask you to notice them, to be present with them, to let them change the feeling of a room.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <img src="https://images.unsplash.com/photo-1608181831718-c9fbe8c45852?w=500&q=80" alt="Candles"
              style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover' }} />
            <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&q=80" alt="Concrete"
              style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', marginTop: '40px' }} />
          </div>
        </div>
      </section>

      {/* DIVIDER */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
        <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, #C9A96E, transparent)' }} />
      </div>

      {/* VALUES */}
      <section style={{ background: '#F0E8DC', padding: '88px 2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>What we believe</p>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416' }}>Our Values</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '32px' }}>
            {[
              { icon: Leaf, title: 'Natural First', desc: 'We use 100% natural soy and coconut wax, cotton wicks, and fragrance oils free of harmful chemicals. No paraffin. No compromise.' },
              { icon: Heart, title: 'Made by Hand', desc: 'Every candle is poured by hand in small batches. Every concrete piece is individually cast, sanded, and sealed in our Cairo studio.' },
              { icon: Flame, title: 'Designed to Last', desc: 'We design for longevity — generous burn times, robust vessels, and concrete pieces built to outlast trends.' },
              { icon: Award, title: 'Honestly Made', desc: 'We\'re transparent about our ingredients, our process, and our prices. Luxury without pretension.' },
            ].map(v => (
              <div key={v.title} style={{ background: '#FDF9F5', padding: '36px 28px' }}>
                <div style={{ width: '48px', height: '48px', background: '#FAF7F2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', boxShadow: '0 2px 12px rgba(74,55,40,0.08)' }}>
                  <v.icon size={22} style={{ color: '#C9A96E' }} />
                </div>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', fontWeight: 400, color: '#2C2416', marginBottom: '12px' }}>{v.title}</h3>
                <p style={{ fontSize: '0.85rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.8 }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '88px 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>The process</p>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 400, color: '#2C2416' }}>From Studio to Your Home</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0' }}>
          {[
            { step: '01', title: 'Source', desc: 'We source only natural waxes, premium fragrance oils, and locally quarried concrete aggregates.' },
            { step: '02', title: 'Craft', desc: 'Each candle is poured by hand. Concrete pieces are cast in custom silicone moulds, demoulded at 48 hours.' },
            { step: '03', title: 'Test', desc: 'Every fragrance blend is burn-tested dozens of times for scent throw, flame behaviour, and clean burn.' },
            { step: '04', title: 'Package', desc: 'Orders are packed in recycled tissue and kraft boxes. No plastic. Shipped within 2-3 days.' },
          ].map((step, i) => (
            <div key={step.step} style={{ padding: '36px 28px', borderLeft: i > 0 ? '1px solid #E8DDD0' : 'none', borderTop: '3px solid transparent', transition: 'border-color 0.3s' }}
              onMouseEnter={e => (e.currentTarget.style.borderTopColor = '#C9A96E')}
              onMouseLeave={e => (e.currentTarget.style.borderTopColor = 'transparent')}>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 300, color: '#E8DDD0', marginBottom: '16px', lineHeight: 1 }}>{step.step}</p>
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', fontWeight: 400, color: '#2C2416', marginBottom: '12px' }}>{step.title}</h3>
              <p style={{ fontSize: '0.84rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.8 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STUDIO IMAGES */}
      <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem 88px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px', height: '480px' }}>
          <img src="https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=900&q=80" alt="Studio"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: '16px' }}>
            <img src="https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=500&q=80" alt="Candle making"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <img src="https://images.unsplash.com/photo-1563289142-af87b8c8b65a?w=500&q=80" alt="Pouring"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: '16px' }}>
            <img src="https://images.unsplash.com/photo-1603006905003-be475563bc59?w=500&q=80" alt="Concrete"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ background: '#2C2416', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', gap: '8px' }}>
              <Flame size={24} style={{ color: '#C9A96E' }} />
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: '#FAF7F2', textAlign: 'center', lineHeight: 1.3 }}>Cairo Studio</p>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.15em', color: '#8B7355', fontFamily: 'Jost, sans-serif', textAlign: 'center' }}>EST. 2021</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: '#2C2416', padding: '72px 2rem', textAlign: 'center' }}>
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: '#C9A96E', fontFamily: 'Jost, sans-serif', marginBottom: '18px' }}>Ready to begin?</p>
        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 300, color: '#FAF7F2', marginBottom: '16px' }}>
          Find your signature scent
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#A09080', fontFamily: 'Jost, sans-serif', marginBottom: '36px', maxWidth: '400px', margin: '0 auto 36px' }}>
          Every Lumière candle is poured with attention. Every concrete piece shaped by hand. Discover what calls to you.
        </p>
        <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '14px 38px', background: '#C9A96E', color: '#2C2416', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 600 }}>
          Shop the Collection <ArrowRight size={14} />
        </Link>
      </section>

    </div>
  );
}
