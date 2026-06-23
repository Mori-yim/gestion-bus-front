// src/services/api.js
import axios from 'axios'

/**
 * ================================================================
 * CONFIGURATION AXIOS - Client HTTP
 * ================================================================
 *
 * Axios est une librairie pour faire des requêtes HTTP depuis React.
 * On crée une instance personnalisée avec :
 *   - L'URL de base de l'API
 *   - Le header Content-Type JSON
 *   - L'injection automatique du token JWT
 *   - La gestion des erreurs (401 → déconnexion automatique)
 * ================================================================
 */

// URL de l'API :
// - En dev : utilise le proxy Vite (localhost:5173/api → localhost:8080/api)
// - En prod : utilise la variable d'environnement VITE_API_URL (définie sur Vercel)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

// Créer une instance Axios configurée
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 secondes max par requête
})

// ============================================================
// INTERCEPTEUR DE REQUÊTES
// Ajoute automatiquement le token JWT à CHAQUE requête
// ============================================================
api.interceptors.request.use(
  (config) => {
    // Récupérer le token stocké dans localStorage
    const token = localStorage.getItem('buscam_token')

    if (token) {
      // Ajouter le header Authorization : "Bearer eyJhbGci..."
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

// ============================================================
// INTERCEPTEUR DE RÉPONSES
// Gère les erreurs HTTP globalement
// ============================================================
api.interceptors.response.use(
  // Requête réussie → retourner directement les données
  (response) => response,

  // Erreur → analyse et traitement
  (error) => {
    if (error.response) {
      const { status } = error.response

      if (status === 401) {
        // Token expiré ou invalide → déconnecter l'utilisateur
        localStorage.removeItem('buscam_token')
        localStorage.removeItem('buscam_user')
        // Rediriger vers la page de connexion
        window.location.href = '/login'
      }

      if (status === 403) {
        console.error('Accès refusé : droits insuffisants')
      }
    }

    return Promise.reject(error)
  }
)

export default api

// ============================================================
// FONCTIONS API ORGANISÉES PAR DOMAINE
// ============================================================

/**
 * API d'authentification
 */
export const authApi = {
  /**
   * Inscription
   * @param {Object} data - { firstName, lastName, email, password, phone }
   */
  register: (data) => api.post('/auth/register', data),

  /**
   * Connexion
   * @param {Object} data - { email, password }
   */
  login: (data) => api.post('/auth/login', data),

  /**
   * Récupère le profil de l'utilisateur connecté
   */
  getMe: () => api.get('/auth/me'),
}

/**
 * API des trajets
 */
export const trajetApi = {
  /**
   * Liste tous les trajets disponibles
   */
  getTrajets: () => api.get('/trajets'),

  /**
   * Détail d'un trajet
   * @param {number} id
   */
  getTrajet: (id) => api.get(`/trajets/${id}`),

  /**
   * Recherche de trajets
   * @param {Object} criteria - { villeDepart, villeArrivee, dateDepart, nombrePlaces }
   */
  rechercher: (criteria) => api.post('/trajets/rechercher', criteria),

  /**
   * Crée un trajet (admin)
   */
  createTrajet: (data) => api.post('/trajets', data),

  /**
   * Annule un trajet (admin)
   */
  annulerTrajet: (id) => api.put(`/trajets/${id}/annuler`),
}

/**
 * API des réservations
 */
export const reservationApi = {
  /**
   * Crée une réservation
   * @param {Object} data - { trajetId, nombrePlaces, modePaiement }
   */
  creerReservation: (data) => api.post('/reservations', data),

  /**
   * Mes réservations
   */
  getMesReservations: () => api.get('/reservations/mes-reservations'),

  /**
   * Annule une réservation
   */
  annulerReservation: (id) => api.put(`/reservations/${id}/annuler`),
}
