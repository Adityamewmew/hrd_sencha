/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sencha: {
          cream: '#FDFBF0',
          sage: '#9CAF88',
          'sage-dark': '#7A9168',
          ink: '#1a1a1a',
          muted: '#5c5c5c',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
