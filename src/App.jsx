// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SearchPage from './pages/SearchPage'
import ReservationPage from './pages/ReservationPage'
import MesReservationsPage from './pages/MesReservationsPage'
import AdminPage from './pages/AdminPage'
import LoadingSpinner from './components/LoadingSpinner'

/**
 * ================================================================
 * COMPOSANT ROUTE PROTÉGÉE
 * ================================================================
 *
 * Redirige vers /login si l'utilisateur n'est pas connecté.
 * Utilisé pour protéger les pages qui nécessitent une auth.
 */
function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth()

  // Attendre la vérification du token avant de décider
  if (isLoading) return <LoadingSpinner />

  // Non connecté → rediriger vers login
  if (!isAuthenticated) return <Navigate to="/login" replace />

  // Page admin mais user non admin → rediriger vers accueil
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />

  return children
}

/**
 * ================================================================
 * COMPOSANT APP - Routeur principal
 * ================================================================
 *
 * React Router v6 :
 * - <Routes>  : groupe de routes (une seule s'active à la fois)
 * - <Route>   : associe un chemin URL à un composant
 * - <Navigate>: redirige automatiquement
 * ================================================================
 */
export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar visible sur toutes les pages */}
      <Navbar />

      <main>
        <Routes>
          {/* ---- PAGES PUBLIQUES ---- */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/recherche" element={<SearchPage />} />

          {/* ---- PAGES PROTÉGÉES (connecté requis) ---- */}
          <Route
            path="/reservation/:trajetId"
            element={
              <ProtectedRoute>
                <ReservationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mes-reservations"
            element={
              <ProtectedRoute>
                <MesReservationsPage />
              </ProtectedRoute>
            }
          />

          {/* ---- PAGE ADMIN (rôle ADMIN requis) ---- */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminPage />
              </ProtectedRoute>
            }
          />

          {/* Route 404 : redirige vers l'accueil */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
