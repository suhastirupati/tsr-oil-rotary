/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#173D2B',
          dark: '#0E281B',
          light: '#22563D',
          mist: '#2E6A4C',
        },
        ivory: {
          DEFAULT: '#F5F0E6',
          warm: '#EDE5D6',
          soft: '#FAF7F1',
        },
        butter: {
          DEFAULT: '#E9BC52',
          light: '#F4D88A',
          deep: '#C9962B',
        },
        earth: {
          DEFAULT: '#9B704D',
          light: '#C19A78',
          dark: '#734F33',
        },
        charcoal: {
          DEFAULT: '#1D211E',
          soft: '#464C47',
          muted: '#6D736E',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 20px 50px -24px rgba(23, 61, 43, 0.16)',
        card: '0 10px 30px -16px rgba(23, 61, 43, 0.12)',
        float: '0 24px 60px -18px rgba(23, 61, 43, 0.25)',
        glass: '0 8px 32px rgba(23, 61, 43, 0.08)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(3deg)' },
        },
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
        floatSlow: 'floatSlow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
