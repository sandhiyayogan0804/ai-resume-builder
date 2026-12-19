/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      sm: '0px',
      md: '0px',
      lg: '0px',
      xl: '0px',
      '2xl': '0px',
    },
    extend: {
      colors: {
        maroon: '#8B0000',
        'maroon-dark': '#680000',
        beige: '#E8D5A8',
        gold: '#C9A86A',
        'gold-light': '#DFBE80',
        sepia: '#6B5B45',
        ink: '#1A1A1A',
        cream: '#FFF8E7',
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'Georgia', '"Times New Roman"', 'serif'],
        body: ['"Poppins"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
