/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Sleek, modern SaaS dark-themed color system
        brand: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d6e0ff',
          300: '#adc2ff',
          400: '#7599ff',
          500: '#3b66ff', // primary blue
          600: '#2543e6',
          700: '#1b2ebd',
          800: '#1a2799',
          900: '#1a257a',
          950: '#10164c',
        },
        dark: {
          50: '#f6f6f7',
          100: '#eaeaeb',
          200: '#cacaca',
          300: '#a3a3a5',
          400: '#7c7c7f',
          500: '#565659',
          600: '#3f3f41',
          700: '#2d2d2f',
          800: '#1f1f21', // background dark
          900: '#141416', // card dark
          950: '#0b0b0c',
        }
      }
    },
  },
  plugins: [],
}
