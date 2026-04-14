'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, ArrowRight, RotateCcw, Sparkles, ChevronRight } from 'lucide-react';
import { MOCK_PRODUCTS } from '@/lib/mockData';
import api from '@/lib/api';
import type { Product } from '@/types';
import { useCartStore } from '@/store';
import toast from 'react-hot-toast';

type Step = 'intro' | 'quiz' | 'loading' | 'result';

const QUESTIONS = [
  {
    id: 'mood',
    question: 'What mood are you hoping to create?',
    options: [
      { value: 'relaxing', label: 'Calm & Relaxing', emoji: '🌙' },
      { value: 'energising', label: 'Fresh & Energising', emoji: '☀️' },
      { value: 'romantic', label: 'Warm & Romantic', emoji: '🌹' },
      { value: 'focused', label: 'Clear & Focused', emoji: '🎯' },
    ],
  },
  {
    id: 'space',
    question: 'Where will you mostly use this candle?',
    options: [
      { value: 'bedroom', label: 'Bedroom', emoji: '🛏️' },
      { value: 'living', label: 'Living Room', emoji: '🛋️' },
      { value: 'bathroom', label: 'Bathroom / Spa', emoji: '🛁' },
      { value: 'workspace', label: 'Home Office', emoji: '💻' },
    ],
  },
  {
    id: 'preference',
    question: 'What scent family speaks to you?',
    options: [
      { value: 'floral', label: 'Floral & Soft', emoji: '🌸' },
      { value: 'woody', label: 'Woody & Earthy', emoji: '🌲' },
      { value: 'fresh', label: 'Fresh & Clean', emoji: '💧' },
      { value: 'warm', label: 'Warm & Spiced', emoji: '🍂' },
    ],
  },
  {
    id: 'intensity',
    question: 'How strong do you like your fragrance?',
    options: [
      { value: 'subtle', label: 'Subtle & Delicate', emoji: '🫧' },
      { value: 'moderate', label: 'Balanced', emoji: '⚖️' },
      { value: 'bold', label: 'Rich & Filling', emoji: '🔥' },
      { value: 'any', label: 'Surprise me!', emoji: '✨' },
    ],
  },
];

interface Recommendation {
  productId: string;
  reason: string;
  tagline: string;
}

export default function ScentQuizPage() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);

  useEffect(() => {
    api.get('/products?category=candles&limit=50')
      .then(({ data }) => { if (data.products?.length) setProducts(data.products); })
      .catch(() => { }); // keep mock on error
  }, []);

  const [step, setStep] = useState<Step>('intro');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [result, setResult] = useState<{ recommendations: Recommendation[]; intro: string } | null>(null);
  const [error, setError] = useState('');
  const { addItem, toggleCart } = useCartStore();

  const handleAnswer = (questionId: string, value: string) => {
    const updated = { ...answers, [questionId]: value };
    setAnswers(updated);
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      submitQuiz(updated);
    }
  };

  const submitQuiz = async (finalAnswers: Record<string, string>) => {
    setStep('loading');
    setError('');

    const productList = products
      .filter(p => p.category === 'candles')
      .map(p => `- ${p.name} (${p.slug}): ${p.scent || ''}, ${p.shortDescription || p.description.slice(0, 80)}`)
      .join('\n');

    const prompt = `You are a luxury candle expert for Lumière, an Egyptian artisan candle brand. Based on a customer's quiz answers, recommend the perfect candles from our collection.

Customer preferences:
- Desired mood: ${finalAnswers.mood}
- Primary space: ${finalAnswers.space}
- Scent preference: ${finalAnswers.preference}
- Fragrance intensity: ${finalAnswers.intensity}

Our candle collection:
${productList}

Respond with ONLY valid JSON (no markdown, no backticks, no explanation) in exactly this format:
{
  "intro": "A warm 2-sentence personalised intro addressing their taste",
  "recommendations": [
    { "productId": "slug-here", "reason": "Why this matches their profile (1-2 sentences)", "tagline": "A short evocative 5-word phrase" },
    { "productId": "slug-here", "reason": "Why this matches their profile (1-2 sentences)", "tagline": "A short evocative 5-word phrase" },
    { "productId": "slug-here", "reason": "Why this matches their profile (1-2 sentences)", "tagline": "A short evocative 5-word phrase" }
  ]
}`;

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();
      const text = data.content?.find((b: any) => b.type === 'text')?.text || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      setStep('result');
    } catch (err) {
      // Fallback: local recommendation logic
      const fallback = buildFallbackRecommendation(finalAnswers);
      setResult(fallback);
      setStep('result');
    }
  };

  const buildFallbackRecommendation = (ans: Record<string, string>) => {
    const candles = products.filter(p => p.category === 'candles');
    const scored = candles.map(p => {
      let score = 0;
      const tags = p.tags || [];
      if (ans.mood === 'relaxing' && (tags.includes('calming') || p.slug === 'lavender-dream')) score += 3;
      if (ans.mood === 'romantic' && (tags.includes('romantic') || tags.includes('floral'))) score += 3;
      if (ans.mood === 'energising' && (tags.includes('fresh') || tags.includes('citrus'))) score += 3;
      if (ans.mood === 'focused' && tags.includes('earthy')) score += 2;
      if (ans.preference === 'floral' && tags.includes('floral')) score += 2;
      if (ans.preference === 'woody' && tags.includes('woody')) score += 2;
      if (ans.preference === 'warm' && tags.includes('warm')) score += 2;
      if (ans.preference === 'fresh' && tags.includes('fresh')) score += 2;
      if (ans.intensity === 'bold' && tags.includes('dark')) score += 1;
      if (ans.intensity === 'subtle' && tags.includes('fresh')) score += 1;
      return { ...p, score };
    });
    scored.sort((a, b) => b.score - a.score);
    const top3 = scored.slice(0, 3);
    return {
      intro: `Based on your love of ${ans.preference} scents and desire for a ${ans.mood} atmosphere, we've curated three candles that feel made for you.`,
      recommendations: top3.map(p => ({
        productId: p.slug,
        reason: `${p.name} pairs perfectly with your ${ans.space} and ${ans.mood} mood. ${p.shortDescription || ''}`,
        tagline: p.shortDescription || `Pure ${p.scent || 'luxury'} experience`,
      })),
    };
  };

  const progress = ((currentQ + (step === 'quiz' ? 0 : QUESTIONS.length)) / QUESTIONS.length) * 100;

  // ─── INTRO ───────────────────────────────────────────────────────────────────
  if (step === 'intro') return (
    <div style={{ minHeight: '90vh', background: '#FAF7F2', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 2rem' }}>
      <div style={{ maxWidth: '520px', textAlign: 'center' }}>
        <div style={{ width: '72px', height: '72px', background: '#2C2416', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 28px', borderRadius: '50%' }}>
          <Sparkles size={30} style={{ color: '#C9A96E' }} />
        </div>
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '14px' }}>AI-Powered</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.2rem, 6vw, 3.6rem)', fontWeight: 400, color: '#2C2416', lineHeight: 1.1, marginBottom: '20px' }}>
          Find Your<br /><em style={{ fontStyle: 'italic', color: '#C9A96E' }}>Perfect Scent</em>
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.8, marginBottom: '12px', maxWidth: '400px', margin: '0 auto 12px' }}>
          Answer 4 quick questions and our AI scent specialist will recommend the candles made for your mood, space, and personality.
        </p>
        <p style={{ fontSize: '0.75rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', marginBottom: '36px' }}>Takes about 60 seconds</p>
        <button onClick={() => setStep('quiz')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '15px 40px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.22em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', fontWeight: 500, transition: 'background 0.2s' }}>
          Begin the Quiz <ArrowRight size={15} />
        </button>
        <p style={{ fontSize: '0.7rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', marginTop: '16px' }}>
          Powered by Claude AI · No account needed
        </p>
      </div>
    </div>
  );

  // ─── QUIZ ────────────────────────────────────────────────────────────────────
  if (step === 'quiz') {
    const q = QUESTIONS[currentQ];
    return (
      <div style={{ minHeight: '90vh', background: '#FAF7F2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 2rem' }}>
        <div style={{ width: '100%', maxWidth: '580px' }}>
          {/* Progress */}
          <div style={{ marginBottom: '48px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: '#8B7355', fontFamily: 'Jost, sans-serif', textTransform: 'uppercase' }}>Question {currentQ + 1} of {QUESTIONS.length}</span>
              <span style={{ fontSize: '0.65rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif' }}>{Math.round(((currentQ) / QUESTIONS.length) * 100)}% complete</span>
            </div>
            <div style={{ height: '2px', background: '#E8DDD0', borderRadius: '2px' }}>
              <div style={{ height: '100%', background: '#C9A96E', borderRadius: '2px', width: `${(currentQ / QUESTIONS.length) * 100}%`, transition: 'width 0.4s ease' }} />
            </div>
          </div>

          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 400, color: '#2C2416', marginBottom: '36px', lineHeight: 1.2 }}>{q.question}</h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {q.options.map(opt => (
              <button key={opt.value} onClick={() => handleAnswer(q.id, opt.value)}
                style={{ padding: '24px 20px', background: '#FDF9F5', border: '1px solid #E8DDD0', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', gap: '10px' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#4A3728'; e.currentTarget.style.background = '#F0E8DC'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#E8DDD0'; e.currentTarget.style.background = '#FDF9F5'; }}>
                <span style={{ fontSize: '1.6rem' }}>{opt.emoji}</span>
                <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: '#2C2416', fontWeight: 400 }}>{opt.label}</span>
              </button>
            ))}
          </div>

          {currentQ > 0 && (
            <button onClick={() => setCurrentQ(currentQ - 1)}
              style={{ marginTop: '24px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#8B7355', fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', gap: '6px' }}>
              ← Back
            </button>
          )}
        </div>
      </div>
    );
  }

  // ─── LOADING ─────────────────────────────────────────────────────────────────
  if (step === 'loading') return (
    <div style={{ minHeight: '90vh', background: '#FAF7F2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '28px' }}>
      <div style={{ position: 'relative', width: '80px', height: '80px' }}>
        <div style={{ position: 'absolute', inset: 0, border: '2px solid #E8DDD0', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', inset: 0, border: '2px solid transparent', borderTopColor: '#C9A96E', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Flame size={24} style={{ color: '#C9A96E' }} />
        </div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#2C2416', marginBottom: '8px' }}>Consulting our scent specialist…</p>
        <p style={{ fontSize: '0.78rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>Analysing your profile and matching fragrances</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  // ─── RESULT ──────────────────────────────────────────────────────────────────
  if (step === 'result' && result) {
    const recs = result.recommendations
      .map(r => ({ rec: r, product: products.find(p => p.slug === r.productId) }))
      .filter(r => r.product);

    return (
      <div style={{ background: '#FAF7F2', minHeight: '100vh' }}>
        {/* Hero */}
        <div style={{ background: '#2C2416', padding: '64px 2rem', textAlign: 'center' }}>
          <Sparkles size={24} style={{ color: '#C9A96E', marginBottom: '20px' }} />
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: '#C9A96E', fontFamily: 'Jost, sans-serif', marginBottom: '14px' }}>Your Personalised Selection</p>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 300, color: '#FAF7F2', marginBottom: '20px', lineHeight: 1.15 }}>
            Your Perfect<br /><em style={{ fontStyle: 'italic', color: '#C9A96E' }}>Scent Profile</em>
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#A09080', fontFamily: 'Jost, sans-serif', lineHeight: 1.8, maxWidth: '520px', margin: '0 auto' }}>{result.intro}</p>
        </div>

        {/* Quiz summary chips */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', padding: '24px 2rem', flexWrap: 'wrap', borderBottom: '1px solid #E8DDD0' }}>
          {Object.entries(answers).map(([k, v]) => (
            <span key={k} style={{ padding: '5px 14px', background: '#F0E8DC', fontSize: '0.7rem', letterSpacing: '0.1em', color: '#5C4A38', fontFamily: 'Jost, sans-serif', textTransform: 'capitalize' }}>
              {v.replace(/-/g, ' ')}
            </span>
          ))}
        </div>

        {/* Recommendations */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '64px 2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', marginBottom: '56px' }}>
            {recs.map(({ rec, product }, i) => product && (
              <div key={product._id} style={{ background: '#FDF9F5', border: '1px solid #E8DDD0', overflow: 'hidden', position: 'relative' }}>
                {i === 0 && (
                  <div style={{ position: 'absolute', top: '14px', left: '14px', background: '#C9A96E', color: '#fff', fontSize: '0.6rem', letterSpacing: '0.15em', padding: '4px 10px', fontFamily: 'Jost, sans-serif', zIndex: 1 }}>
                    BEST MATCH
                  </div>
                )}
                <div style={{ aspectRatio: '4/3', overflow: 'hidden' }}>
                  <img src={product.images[0]?.url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')} />
                </div>
                <div style={{ padding: '24px' }}>
                  <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8B7355', fontFamily: 'Jost, sans-serif', marginBottom: '6px' }}>{product.scent}</p>
                  <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 400, color: '#2C2416', marginBottom: '6px' }}>{product.name}</h3>
                  <p style={{ fontSize: '0.75rem', color: '#C9A96E', fontFamily: 'Jost, sans-serif', fontStyle: 'italic', marginBottom: '14px' }}>{rec.tagline}</p>
                  <p style={{ fontSize: '0.825rem', color: '#5C4A38', fontFamily: 'Jost, sans-serif', lineHeight: 1.75, marginBottom: '20px' }}>{rec.reason}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                    <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', color: '#2C2416' }}>EGP {product.price.toLocaleString()}</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Link href={`/product/${product.slug}`}
                        style={{ padding: '9px 16px', border: '1px solid #E8DDD0', color: '#4A3728', textDecoration: 'none', fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
                        View
                      </Link>
                      <button onClick={() => { addItem(product); toast.success(`${product.name} added!`); toggleCart(); }}
                        style={{ padding: '9px 16px', background: '#4A3728', color: '#FAF7F2', border: 'none', cursor: 'pointer', fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Retake + shop */}
          <div style={{ textAlign: 'center', display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => { setStep('intro'); setAnswers({}); setCurrentQ(0); setResult(null); }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '13px 28px', border: '1px solid #4A3728', color: '#4A3728', background: 'none', cursor: 'pointer', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
              <RotateCcw size={13} /> Retake Quiz
            </button>
            <Link href="/shop"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '13px 28px', background: '#4A3728', color: '#FAF7F2', textDecoration: 'none', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
              Shop All Candles <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
