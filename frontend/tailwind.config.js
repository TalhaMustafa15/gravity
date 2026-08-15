/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#070913',
          800: '#0b0e1b',
          700: '#111528',
          600: '#171c35',
          500: '#1e2444',
        },
        brand: {
          purple: '#7c3aed',
          violet: '#6d28d9',
          indigo: '#4f46e5',
          blue: '#3b82f6',
          cyan: '#06b6d4',
          accent: '#8b5cf6',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-purple': '0 0 25px -5px rgba(124, 58, 237, 0.4)',
        'glow-blue': '0 0 25px -5px rgba(59, 130, 246, 0.4)',
      }
    },
  },
  plugins: [],
}
