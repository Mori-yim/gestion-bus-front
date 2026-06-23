// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../services/api'

/**
 * ================================================================
 * CONTEXTE D'AUTHENTIFICATION
 * ================================================================
 *
 * Le Context React permet de partager des données entre composants
 * sans passer par les props (prop drilling).
 *
 * Ici, le AuthContext fournit à TOUTE l'application :
 *   - user       : l'utilisateur connecté (ou null)
 *   - isLoading  : état de chargement initial
 *   - login()    : fonction de connexion
 *   - logout()   : fonction de déconnexion
 *   - register() : fonction d'inscription
 *   - isAdmin    : true si l'utilisateur est ADMIN
 *
 * Usage dans n'importe quel composant :
 *   const { user, login, logout } = useAuth()
 * ================================================================
 */

// 1. Créer le contexte (valeur par défaut = null)
const AuthContext = createContext(null)

/**
 * AuthProvider : enveloppe l'application et fournit le contexte
 * Doit être le parent de tout composant qui utilise useAuth()
 */
export function AuthProvider({ children }) {
  // L'utilisateur connecté (null = non connecté)
  const [user, setUser] = useState(null)

  // true pendant la vérification du token au démarrage
  const [isLoading, setIsLoading] = useState(true)

  // ============================================================
  // AU DÉMARRAGE : vérifier si un token existe en localStorage
  // ============================================================
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('buscam_token')
      const savedUser = localStorage.getItem('buscam_user')

      if (token && savedUser) {
        try {
          // Vérifier que le token est encore valide en appelant /auth/me
          const response = await authApi.getMe()
          setUser(response.data.data)
        } catch (error) {
          // Token expiré → nettoyer le localStorage
          localStorage.removeItem('buscam_token')
          localStorage.removeItem('buscam_user')
          setUser(null)
        }
      }

      setIsLoading(false)
    }

    initAuth()
  }, [])

  /**
   * Connexion : appelle l'API, stocke le token et l'utilisateur
   */
  const login = useCallback(async (email, password) => {
    const response = await authApi.login({ email, password })
    const { token, user: userData } = response.data.data

    // Stocker dans localStorage (persiste entre les sessions)
    localStorage.setItem('buscam_token', token)
    localStorage.setItem('buscam_user', JSON.stringify(userData))

    setUser(userData)
    return userData
  }, [])

  /**
   * Inscription : appelle l'API, stocke automatiquement le token
   */
  const register = useCallback(async (formData) => {
    const response = await authApi.register(formData)
    const { token, user: userData } = response.data.data

    localStorage.setItem('buscam_token', token)
    localStorage.setItem('buscam_user', JSON.stringify(userData))

    setUser(userData)
    return userData
  }, [])

  /**
   * Déconnexion : efface tout
   */
  const logout = useCallback(() => {
    localStorage.removeItem('buscam_token')
    localStorage.removeItem('buscam_user')
    setUser(null)
  }, [])

  // Valeurs exposées à toute l'application
  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,              // true si user !== null
    isAdmin: user?.role === 'ADMIN',       // true si rôle ADMIN
    login,
    register,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook personnalisé pour utiliser le contexte d'auth
 * Lève une erreur si utilisé en dehors du AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider')
  }
  return context
}
