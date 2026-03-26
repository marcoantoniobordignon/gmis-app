import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#06070B', 900: '#0B0D13', 800: '#12151C',
          700: '#1A1E27', 600: '#252A36', 500: '#343B4A',
          400: '#505A6B', 300: '#727E91', 200: '#A3ADC0', 100: '#E1E6EE',
        },
        gold: {
          700: '#7D5F1B', 600: '#A37D24', 500: '#C89A2D',
          400: '#DEB550', 300: '#EFCE80', 200: '#F9EDCA',
        },
        ore: {
          100: '#F0ECE6', 200: '#DED7CC', 300: '#C0B7A8',
          400: '#988E7F', 500: '#6B6255',
        },
        jade: {
          500: '#22C55E',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body:    ['var(--font-body)'],
        mono:    ['var(--font-mono)'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out both',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
export default config;
