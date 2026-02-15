/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'nifty-blue': '#1e40af',
        'nifty-gold': '#fbbf24',
      }
    },
  },
  plugins: [],
}
