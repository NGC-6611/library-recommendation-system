/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // This enables your light/dark toggle!
  theme: {
    extend: {
      colors: {
        earth: {
          50: '#fdfcfb',
          100: '#f7f3f0',
          200: '#ece3db',
          300: '#d7c4b5',
          400: '#af8e75',
          500: '#967157', 
          600: '#7d5a44',
          700: '#5e4433',
          800: '#433025',
          900: '#2a1e17',
        },
        sage: {
          400: '#a3b18a',
          500: '#8a9a5b',
          600: '#588157',
        }
      },
    },
  },
  plugins: [],
}