import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F2',
        'warm-white': '#FDF9F5',
        sand: '#E8DDD0',
        linen: '#F0E8DC',
        taupe: '#C4B5A5',
        walnut: '#8B7355',
        espresso: '#4A3728',
        charcoal: '#2C2416',
        blush: '#E8C4B0',
        sage: '#9BAE9B',
        gold: '#C9A96E',
        'gold-light': '#E8D5B0',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Jost', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['4.5rem', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'display-sm': ['3rem', { lineHeight: '1.1', letterSpacing: '-0.01em' }],
        'heading': ['2.25rem', { lineHeight: '1.2' }],
      },
      boxShadow: {
        'warm': '0 8px 40px rgba(74, 55, 40, 0.10)',
        'warm-lg': '0 20px 60px rgba(74, 55, 40, 0.14)',
        'card': '0 2px 20px rgba(74, 55, 40, 0.08)',
      },
      animation: {
        'fade-up': 'fadeUp 0.7s ease forwards',
        'fade-in': 'fadeIn 0.5s ease forwards',
        'float': 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
export default config
