/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        wood: {
          50: '#faf6f2',
          100: '#f3e9dd',
          200: '#e6d1b8',
          300: '#d4b089',
          400: '#c28d5b',
          500: '#b37541',
          600: '#a66137',
          700: '#8a4d30',
          800: '#70402e',
          900: '#5D4037',
          950: '#38231c',
        },
        felt: {
          50: '#f0faf1',
          100: '#dbf3dd',
          200: '#b9e6be',
          300: '#89d292',
          400: '#54b660',
          500: '#2E7D32',
          600: '#236328',
          700: '#1f4f23',
          800: '#1c3f1f',
          900: '#18341b',
          950: '#0a1d0c',
        },
        gold: {
          50: '#fffbe5',
          100: '#fff5c2',
          200: '#ffe988',
          300: '#ffd743',
          400: '#ffc21a',
          500: '#FFB300',
          600: '#e28900',
          700: '#bb6102',
          800: '#984b0a',
          900: '#7c3e0e',
          950: '#481f03',
        },
        wear: {
          good: '#43A047',
          warn: '#FB8C00',
          bad: '#E53935',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['"Noto Sans SC"', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.75' },
        },
      },
    },
  },
  plugins: [],
};
