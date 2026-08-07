import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        sans: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        // "Ops board" palette — deep space navy panels, amber signal accent,
        // teal for active/in-progress state.
        base: {
          950: '#080B14', // page background
          900: '#0B1120', // panel background
          850: '#111A2E',
          800: '#141B2D', // card background
          700: '#1E293B',
          600: '#334155',
        },
        ink: {
          100: '#F1F5F9', // primary text on dark
          300: '#CBD5E1',
          400: '#94A3B8', // muted text
          500: '#64748B',
        },
        signal: {
          DEFAULT: '#F5A623', // amber — priority / primary accent
          50: '#FFF7E8',
          400: '#F7B84D',
          500: '#F5A623',
          600: '#D68A0F',
        },
        pulse: {
          DEFAULT: '#5EEAD4', // teal — in-progress / active
          500: '#5EEAD4',
          600: '#2DD4BF',
        },
        danger: {
          DEFAULT: '#F87171',
          500: '#F87171',
          600: '#EF4444',
        },
        ok: {
          DEFAULT: '#4ADE80',
          500: '#4ADE80',
          600: '#22C55E',
        },
      },
      backgroundImage: {
        'dot-grid':
          'radial-gradient(circle, rgba(148,163,184,0.14) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '18px 18px',
      },
      boxShadow: {
        panel: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)',
        glow: '0 0 0 1px rgba(245,166,35,0.35), 0 0 24px -4px rgba(245,166,35,0.35)',
      },
      borderRadius: {
        xl: '0.875rem',
      },
    },
  },
  plugins: [],
};
export default config;
