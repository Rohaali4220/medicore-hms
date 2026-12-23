/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eef4ff',
          100: '#dce7ff',
          200: '#bbd0ff',
          300: '#8caefc',
          400: '#5e87f8',
          500: '#3b63f2',
          600: '#2744e4',
          700: '#2334c9',
          800: '#242ea1',
          900: '#242e80',
          950: '#191b4d',
        },
        accent: {
          500: '#22c55e',
          600: '#16a34a',
        },
      },
      boxShadow: {
        'soft': '0 1px 2px rgba(15,23,42,0.06), 0 8px 24px -8px rgba(15,23,42,0.08)',
        'glow': '0 0 0 1px rgba(39,68,228,0.1), 0 10px 40px -10px rgba(39,68,228,0.35)',
      },
      fontFamily: {
        display: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      backgroundImage: {
        'hero': 'radial-gradient(1200px 500px at 50% -100px, rgba(59,99,242,0.18), transparent 60%), radial-gradient(900px 400px at 100% 50%, rgba(34,197,94,0.08), transparent 60%)',
      },
    },
  },
  plugins: [],
};
