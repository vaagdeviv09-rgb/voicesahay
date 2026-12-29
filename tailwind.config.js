/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#0B835C',
          dark: '#086B4B',
          deep: '#06573D',
          light: '#E6F4EF',
          muted: '#C8E6DB',
        },
        pine: {
          DEFAULT: '#1C2B27',
          soft: '#354842',
          muted: '#596B65',
        },
        mist: {
          DEFAULT: '#EFF1F6',
          soft: '#F7F8FB',
          border: '#DFE3EC',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Noto Sans Telugu',
          'Noto Sans Devanagari',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(28, 43, 39, 0.05)',
        card: '0 4px 24px rgba(28, 43, 39, 0.06)',
        voice: '0 12px 40px rgba(11, 131, 92, 0.22)',
      },
      keyframes: {
        wavePulse: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
        softRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.55' },
          '100%': { transform: 'scale(1.45)', opacity: '0' },
        },
      },
      animation: {
        wave: 'wavePulse 1.1s ease-in-out infinite',
        ring: 'softRing 2s ease-out infinite',
      },
    },
  },
  plugins: [],
};
