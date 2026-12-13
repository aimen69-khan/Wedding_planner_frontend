/** @type {import('tailwindcss').Config} */
// Refined premium palette for the upgraded Shaadi Planner UI.
// Ported verbatim from the Vite/React version — the brand colours,
// fonts, shadows, animations and keyframes are all preserved so the
// Next.js build looks identical to the original.
export default {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        burg: { DEFAULT: '#5B1A2E', light: '#7A2A40', dark: '#3A0A18', ink: '#2A050E' },
        gold: { DEFAULT: '#C9A24B', light: '#E6C977', dark: '#A8822F', soft: '#F2E3B0' },
        blush: { DEFAULT: '#F6E7D6', 2: '#EAD7BF', 3: '#E0C4A8' },
        cream: { DEFAULT: '#FBF4E9', dark: '#F3E8D6' },
        rose: { DEFAULT: '#C84B6B', light: '#E08AA1', soft: '#F9DCE4' },
        sage: { DEFAULT: '#6B8E5A', light: '#9BB589', soft: '#E2EAD8' },
        ink: { DEFAULT: '#241419', soft: '#5C4A52', muted: '#8A7A80' },
      },
      fontFamily: {
        playfair: ['"Playfair Display"', 'Georgia', 'serif'],
        inter: ['Inter', 'system-ui', 'sans-serif'],
      },
      screens: { xs: '420px' },
      borderRadius: { '4xl': '2rem', '5xl': '2.5rem' },
      animation: {
        'fade-up': 'fadeUp 0.5s ease both',
        'fade-in': 'fadeIn 0.4s ease both',
        'float': 'float 3s ease infinite',
        'glow': 'glow 2.5s ease infinite',
        'bounce-in': 'bounceIn 0.5s cubic-bezier(0.34,1.56,0.64,1)',
        'spin-slow': 'spin 1s linear infinite',
        'pulse-soft': 'pulse 2s ease infinite',
        'gradient': 'gradShift 3s ease infinite',
        'heart-beat': 'heartBeat 0.6s ease',
        'confetti': 'confetti linear forwards',
        'shimmer': 'shimmer 2.2s linear infinite',
        'scale-in': 'scaleIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both',
      },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: 'translateY(24px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        glow: { '0%,100%': { boxShadow: '0 0 8px rgba(201,162,75,0.3)' }, '50%': { boxShadow: '0 0 22px rgba(201,162,75,0.7)' } },
        bounceIn: { '0%': { transform: 'scale(0.3)', opacity: 0 }, '50%': { transform: 'scale(1.1)' }, '70%': { transform: 'scale(0.95)' }, '100%': { transform: 'scale(1)', opacity: 1 } },
        gradShift: { '0%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' }, '100%': { backgroundPosition: '0% 50%' } },
        heartBeat: { '0%,100%': { transform: 'scale(1)' }, '30%': { transform: 'scale(1.35)' }, '60%': { transform: 'scale(1)' } },
        confetti: { '0%': { transform: 'translateY(-10px) rotate(0deg)', opacity: 1 }, '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: 0 } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        scaleIn: { '0%': { transform: 'scale(0.92)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
      },
      boxShadow: {
        'card': '0 4px 24px rgba(59,10,24,0.08)',
        'card-lg': '0 16px 56px rgba(59,10,24,0.18)',
        'soft': '0 2px 12px rgba(59,10,24,0.06)',
        'gold': '0 8px 28px rgba(201,162,75,0.28)',
        'inner-line': 'inset 0 0 0 1px rgba(201,162,75,0.18)',
      },
      backgroundImage: {
        'gold-shimmer': "linear-gradient(110deg, transparent 30%, rgba(230,201,119,0.45) 50%, transparent 70%)",
      },
    },
  },
  plugins: [],
}
