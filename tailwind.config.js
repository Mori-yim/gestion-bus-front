// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  // Indique à Tailwind quels fichiers scanner pour les classes utilisées
  // (purge CSS : supprime les classes non utilisées en production → bundle plus petit)
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Couleurs personnalisées BusCam
      colors: {
        brand: {
          50:  '#fff7ed',
          100: '#ffedd5',
          500: '#f97316',  // Orange principal (même que orange-500 Tailwind)
          600: '#ea580c',
          700: '#c2410c',
          900: '#7c2d12',
        }
      },
      // Animations personnalisées
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
