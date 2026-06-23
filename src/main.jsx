// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import './index.css'

/**
 * ================================================================
 * POINT D'ENTRÉE REACT
 * ================================================================
 *
 * On enveloppe App avec tous les providers nécessaires :
 *
 * BrowserRouter      : gestion des routes (React Router v6)
 * QueryClientProvider: gestion des requêtes API (React Query)
 * AuthProvider       : contexte d'authentification
 * Toaster            : notifications toast (react-hot-toast)
 * ================================================================
 */

// Configuration de React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Durée pendant laquelle les données sont considérées "fraîches"
      staleTime: 1000 * 60 * 5, // 5 minutes

      // Nombre de tentatives en cas d'erreur
      retry: 1,

      // Ne pas refetch au focus de la fenêtre (évite des requêtes inutiles)
      refetchOnWindowFocus: false,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <App />
          {/* Toaster : affiche les notifications en haut à droite */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1e293b',
                color: '#f1f5f9',
                borderRadius: '8px',
              },
              success: {
                iconTheme: { primary: '#22c55e', secondary: '#fff' },
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: '#fff' },
              },
            }}
          />
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>
)
