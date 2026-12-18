/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#050607',
          900: '#090a0c',
          850: '#0d0f12',
          800: '#12151a',
          750: '#171b21',
          700: '#1d222a',
          600: '#2a313c',
        },
        bone: {
          50: '#faf8f4',
          100: '#f3efe8',
          200: '#e6dfd3',
          300: '#cfc6b7',
          400: '#9e978c',
          500: '#77726b',
        },
        rosso: {
          400: '#ff5a4f',
          500: '#f23b31',
          600: '#d31f17',
          700: '#a8120c',
        },
        champagne: {
          300: '#ecd5ab',
          400: '#d8b87f',
          500: '#c39b58',
          600: '#9c783f',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        sans: ['"Manrope Variable"', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        wider2: '0.18em',
        wider3: '0.26em',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(242,59,49,.35), 0 12px 50px -12px rgba(242,59,49,.45)',
        card: '0 24px 70px -30px rgba(0,0,0,.85)',
        inset: 'inset 0 1px 0 rgba(255,255,255,.06)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(.8)', opacity: '.9' },
          '100%': { transform: 'scale(2.1)', opacity: '0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.16,1,.3,1) both',
        'pulse-ring': 'pulse-ring 2s cubic-bezier(.16,1,.3,1) infinite',
        marquee: 'marquee 36s linear infinite',
        shimmer: 'shimmer 2.2s linear infinite',
      },
    },
  },
  plugins: [],
};
