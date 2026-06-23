// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * ================================================================
 * CONFIGURATION VITE
 * ================================================================
 *
 * Vite = outil de build ultra-rapide (remplace Create React App)
 *
 * Le proxy est essentiel en développement :
 * - React tourne sur localhost:5173
 * - Spring Boot tourne sur localhost:8080
 * - Sans proxy : CORS bloquerait toutes les requêtes
 * - Avec proxy : Vite redirige /api/* vers localhost:8080
 *
 * En production (Vercel), les requêtes vont directement vers l'URL
 * de l'API Spring Boot (Railway/Render).
 * ================================================================
 */
export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,  // Port de développement React
    proxy: {
      // Toutes les requêtes commençant par /api sont redirigées
      '/api': {
        target: 'http://localhost:8080',  // Notre API Spring Boot
        changeOrigin: true,               // Change le header Origin
        secure: false,                    // Désactive la vérification SSL (dev seulement)
      }
    }
  },

  build: {
    outDir: 'dist',     // Dossier de build (ce que Vercel déploie)
    sourcemap: true,    // Garde les source maps pour le debug
  }
})
