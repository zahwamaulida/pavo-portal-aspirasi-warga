export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        pavo: {
          50: '#f2f6f3', 100: '#e3ece6', 200: '#c5d9cb', 300: '#9bbba6',
          400: '#6f9b80', 500: '#4c7d60', 600: '#3a634c', 700: '#2f503e',
          800: '#264032', 900: '#1c3025',
        },
      },
      boxShadow: { card: '0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.06)' },
    },
  },
  plugins: [],
}