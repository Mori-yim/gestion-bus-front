// postcss.config.js
// PostCSS est utilisé par Vite pour transformer le CSS
// Tailwind et Autoprefixer s'exécutent comme des plugins PostCSS
export default {
  plugins: {
    tailwindcss: {},    // Traite les directives @tailwind
    autoprefixer: {},   // Ajoute automatiquement les préfixes vendeurs (-webkit-, -moz-, etc.)
  },
}
