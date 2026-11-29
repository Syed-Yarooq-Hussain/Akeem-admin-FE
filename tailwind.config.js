/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#182230',
        muted: '#667085',
        line: '#eaecf0',
        brand: { DEFAULT: '#6259e8', dark: '#5148d7', soft: '#efedff' }
      },
      boxShadow: {
        panel: '0 2px 8px rgba(16, 24, 40, .04), 0 1px 2px rgba(16, 24, 40, .03)'
      }
    }
  },
  plugins: []
}
