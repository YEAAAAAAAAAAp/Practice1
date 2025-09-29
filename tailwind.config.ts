import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#e8edff',
          200: '#cdd8ff',
          300: '#a9bbff',
          400: '#8194ff',
          500: '#5d6cff',
          600: '#3a45ff',
          700: '#2b33db',
          800: '#2329ad',
          900: '#202785',
        },
      },
      transitionProperty: {
        'opacity-transform': 'opacity, transform',
      },
    },
  },
  plugins: [],
};

export default config;


