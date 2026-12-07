import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx,mdx}', './components/**/*.{ts,tsx}', './content/**/*.{mdx,ts}', './mdx-components.tsx'],
  theme: {
    extend: {
      colors: {
        ink: '#14161A',
        ink2: '#4A515B',
        accent: '#2447C4',
        ahead: '#166534',
        behind: '#92400E',
        card: '#FFFFFF',
        edge: '#E3E6EA',
        bg1: '#E8EEF5',
        bg2: '#DFE7F1',
      },
      fontFamily: {
        sans: ['var(--font-outfit)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // One scale for the whole site. The largest type is light, as the app sets its big figures.
        display: ['clamp(2.5rem, 1.55rem + 4vw, 4.5rem)', { lineHeight: '1.03', letterSpacing: '-0.035em' }],
        title: ['clamp(2rem, 1.55rem + 1.9vw, 3rem)', { lineHeight: '1.08', letterSpacing: '-0.028em' }],
        heading: ['clamp(1.375rem, 1.2rem + 0.75vw, 1.75rem)', { lineHeight: '1.2', letterSpacing: '-0.018em' }],
        lead: ['clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem)', { lineHeight: '1.55', letterSpacing: '-0.005em' }],
        body: ['1.0625rem', { lineHeight: '1.65' }],
      },
      maxWidth: {
        page: '72rem',
        prose: '40rem',
      },
      borderRadius: {
        panel: '2rem',
        card: '1.5rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 22, 26, 0.04), 0 14px 34px -18px rgba(24, 44, 96, 0.24)',
        lift: '0 1px 2px rgba(20, 22, 26, 0.05), 0 24px 48px -22px rgba(24, 44, 96, 0.36)',
        button: 'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 10px 20px -10px rgba(20, 22, 26, 0.6)',
      },
    },
  },
  plugins: [],
};

export default config;
