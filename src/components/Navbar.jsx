// src/components/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom'
import { Bus, LogOut, User, LayoutDashboard, Ticket } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

/**
 * ================================================================
 * COMPOSANT NAVBAR
 * ================================================================
 *
 * Barre de navigation principale.
 * S'adapte selon l'état de connexion :
 *   - Non connecté : boutons Connexion / Inscription
 *   - Connecté     : nom du user, Mes Réservations, Déconnexion
 *   - Admin        : + lien Dashboard Admin
 * ================================================================
 */
export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Déconnexion réussie')
    navigate('/')
  }

  return (
    <nav className="bg-slate-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo + Nom */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl hover:text-orange-400 transition-colors">
            <Bus size={28} className="text-orange-400" />
            <span>BusCam</span>
          </Link>

          {/* Navigation centrale */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="hover:text-orange-400 transition-colors text-sm font-medium">
              Accueil
            </Link>
            <Link to="/recherche" className="hover:text-orange-400 transition-colors text-sm font-medium">
              Rechercher
            </Link>
          </div>

          {/* Partie droite : auth */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Mes Réservations */}
                <Link
                  to="/mes-reservations"
                  className="flex items-center gap-1 text-sm hover:text-orange-400 transition-colors"
                >
                  <Ticket size={16} />
                  <span className="hidden sm:inline">Mes billets</span>
                </Link>

                {/* Dashboard Admin (visible seulement si admin) */}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1 text-sm bg-orange-500 hover:bg-orange-600 px-3 py-1.5 rounded-md transition-colors"
                  >
                    <LayoutDashboard size={16} />
                    <span>Admin</span>
                  </Link>
                )}

                {/* Nom de l'utilisateur */}
                <div className="flex items-center gap-1 text-sm text-slate-300">
                  <User size={16} />
                  <span>{user?.firstName}</span>
                </div>

                {/* Bouton déconnexion */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm hover:text-red-400 transition-colors"
                  title="Se déconnecter"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm hover:text-orange-400 transition-colors font-medium"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="bg-orange-500 hover:bg-orange-600 text-white text-sm px-4 py-2 rounded-md transition-colors font-medium"
                >
                  S'inscrire
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
