import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#050608',
          900: '#0b0f14',
          800: '#121821',
        },
        haze: {
          400: '#9aa4b2',
          200: '#c5ced8',
        },
        leaf: '#39d98a',
        ember: '#f05454',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Trebuchet MS"', 'sans-serif'],
        body: ['"Space Grotesk"', '"Trebuchet MS"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(148, 163, 184, 0.12), 0 20px 60px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
} satisfies Config;
