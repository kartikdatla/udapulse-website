import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx,mdx}', './components/**/*.{ts,tsx}', './content/**/*.mdx', './mdx-components.tsx'],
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
    },
  },
  plugins: [],
};

export default config;
