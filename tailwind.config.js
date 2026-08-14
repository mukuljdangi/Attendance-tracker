/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        akpsi: {
          maroon: '#6a1b2f',
          gold: '#c9a227',
        },
      },
    },
  },
  plugins: [],
}
