import Link from 'next/link';
import { Flame, AlertTriangle, CheckCircle, Info } from 'lucide-react';

export default function CandleCarePage() {
  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '60px 2rem 100px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <Flame size={32} style={{ color: '#C9A96E', marginBottom: '20px' }} />
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '12px' }}>Guide</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 400, color: '#2C2416', marginBottom: '16px' }}>Candle Care</h1>
          <p style={{ fontSize: '0.9rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.8, maxWidth: '540px', margin: '0 auto' }}>
            A well-cared for candle burns more cleanly, lasts longer, and fills your space with a richer fragrance. Follow these simple steps to get the most from your Lumière candle.
          </p>
        </div>

        {/* First Burn */}
        <div style={{ background: '#F0E8DC', borderLeft: '3px solid #C9A96E', padding: '28px 32px', marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <Info size={20} style={{ color: '#C9A96E', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: '#2C2416', marginBottom: '10px' }}>The First Burn is the Most Important</h3>
              <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.8 }}>
                Always allow the wax to melt all the way to the edges of the vessel on the first burn (usually 2–3 hours). This prevents "tunneling" — where wax builds up on the sides and the candle burns down the middle, wasting a significant portion of your candle.
              </p>
            </div>
          </div>
        </div>

        {/* Tips grid */}
        <div style={{ display: 'grid', gap: '32px', marginBottom: '56px' }}>
          {[
            {
              title: 'Trim your wick',
              content: 'Before each burn, trim the wick to 5mm (about ¼ inch). A shorter wick produces a smaller, cleaner flame with less soot. You can use scissors, nail clippers, or a proper wick trimmer. Remove any trimmings from the wax pool.',
              icon: CheckCircle,
            },
            {
              title: 'Burn for the right amount of time',
              content: 'Don\'t burn a candle for more than 4 hours at a time. After 4 hours, extinguish, let it cool for at least 2 hours, re-trim the wick, then relight. Extended burns can cause the wick to "mushroom," the wax to overheat, and the vessel to become dangerously hot.',
              icon: CheckCircle,
            },
            {
              title: 'Keep it away from drafts',
              content: 'Burning in a drafty spot causes uneven burns, excessive flickering, and can lead to soot marks on your vessel. Place your candle on a stable surface, away from open windows, fans, or air conditioning vents.',
              icon: CheckCircle,
            },
            {
              title: 'How to extinguish properly',
              content: 'Use a snuffer or gently dip the wick into the wax pool using a wick dipper, then straighten. This eliminates smoke and prevents the wick from smouldering. Blowing out a candle creates unnecessary smoke and can disturb the wax.',
              icon: CheckCircle,
            },
            {
              title: 'Stop at 1cm of wax',
              content: 'Always discontinue use when 1cm of wax remains. Burning beyond this can cause the vessel to overheat and crack, especially in glass or thinner concrete. At this point, you can clean out the remaining wax and repurpose the vessel as a small plant pot or storage dish.',
              icon: CheckCircle,
            },
          ].map(tip => (
            <div key={tip.title} style={{ display: 'flex', gap: '20px', paddingBottom: '32px', borderBottom: '1px solid #F0E8DC' }}>
              <tip.icon size={18} style={{ color: '#C9A96E', flexShrink: 0, marginTop: '3px' }} />
              <div>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.2rem', fontWeight: 400, color: '#2C2416', marginBottom: '10px' }}>{tip.title}</h3>
                <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.85 }}>{tip.content}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Safety */}
        <div style={{ background: '#2C2416', padding: '36px 40px', marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <AlertTriangle size={18} style={{ color: '#C9A96E' }} />
            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: '#FAF7F2' }}>Safety First</h3>
          </div>
          <div style={{ display: 'grid', gap: '10px' }}>
            {[
              'Never leave a burning candle unattended',
              'Keep out of reach of children and pets',
              'Always burn on a heat-resistant surface',
              'Keep away from flammable materials',
              'Do not move a burning candle — the vessel will be hot',
              'Do not use water to extinguish',
            ].map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '4px', height: '4px', background: '#C9A96E', borderRadius: '50%', flexShrink: 0 }} />
                <p style={{ fontSize: '0.84rem', color: '#A09080', fontFamily: 'Jost, sans-serif' }}>{s}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Concrete care */}
        <div style={{ marginBottom: '56px' }}>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 400, color: '#2C2416', marginBottom: '20px' }}>Caring for Concrete</h2>
          <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.85, marginBottom: '16px' }}>
            Our concrete pieces are sealed for durability, but some simple care will keep them looking beautiful for years.
          </p>
          {[
            { label: 'Cleaning', text: 'Wipe with a damp cloth. Avoid abrasive cleaners which can scratch the sealant.' },
            { label: 'Water', text: 'Although sealed, avoid leaving water sitting in the base for extended periods.' },
            { label: 'Wax removal', text: 'To remove wax from inside a holder, place it in the freezer for 1 hour, then pop out the wax with a butter knife.' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', gap: '16px', padding: '14px 0', borderBottom: '1px solid #F0E8DC' }}>
              <span style={{ fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', fontWeight: 500, minWidth: '90px', paddingTop: '2px' }}>{item.label}</span>
              <p style={{ fontSize: '0.875rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.7 }}>{item.text}</p>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.875rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '24px' }}>
            Have more questions? We'd love to hear from you.
          </p>
          <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '13px 32px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
            Shop Candles
          </Link>
        </div>
      </div>
    </div>
  );
}
