/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#071427', 900: '#0b2a4a', 800: '#123a63', 700: '#1a4f85' },
        gov: { bg: '#f3f6fb', border: '#d9e2ec', muted: '#627d98' }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif']
      },
      boxShadow: { panel: '0 1px 2px rgba(16,24,40,.04), 0 1px 4px rgba(16,24,40,.02)' }
    }
  },
  plugins: []
};
