// src/pages/SearchPage.jsx
import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Search, SlidersHorizontal } from 'lucide-react'
import { trajetApi } from '../services/api'
import TrajetCard from '../components/TrajetCard'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

/**
 * ================================================================
 * PAGE DE RECHERCHE DE TRAJETS
 * ================================================================
 *
 * Reçoit les critères initiaux depuis l'URL state (HomePage).
 * L'utilisateur peut modifier et relancer la recherche.
 *
 * useMutation : hook React Query pour les requêtes POST/PUT/DELETE
 * (contrairement à useQuery qui est pour les GET)
 * ================================================================
 */
export default function SearchPage() {
  // Récupérer les critères passés depuis la HomePage
  const location = useLocation()

  const [form, setForm] = useState({
    villeDepart: location.state?.villeDepart || '',
    villeArrivee: location.state?.villeArrivee || '',
    dateDepart: location.state?.dateDepart || new Date().toISOString().split('T')[0],
    nombrePlaces: 1,
  })

  /**
   * useMutation : pour les requêtes qui modifient des données (POST ici)
   * mutate()    : déclenche la requête
   * data        : résultat de la requête
   * isPending   : true pendant la requête
   */
  const { mutate: rechercher, data, isPending, isError } = useMutation({
    mutationFn: (criteria) => trajetApi.rechercher(criteria),
    onError: () => toast.error('Erreur lors de la recherche'),
  })

  const trajets = data?.data?.data || []

  // Lancer la recherche automatiquement si des critères arrivent de la HomePage
  useEffect(() => {
    if (location.state?.villeDepart && location.state?.villeArrivee) {
      rechercher(form)
    }
  }, []) // eslint-disable-line

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.villeDepart || !form.villeArrivee || !form.dateDepart) {
      toast.error('Veuillez remplir tous les champs')
      return
    }
    rechercher(form)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* ============================================================
          FORMULAIRE DE RECHERCHE
          ============================================================ */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8">
        <h1 className="text-xl font-bold text-slate-900 mb-5 flex items-center gap-2">
          <SlidersHorizontal size={20} className="text-orange-500" />
          Rechercher un trajet
        </h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">

          {/* Ville départ */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Départ
            </label>
            <input
              type="text"
              name="villeDepart"
              value={form.villeDepart}
              onChange={handleChange}
              placeholder="Ex: Douala"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
          </div>

          {/* Ville arrivée */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Arrivée
            </label>
            <input
              type="text"
              name="villeArrivee"
              value={form.villeArrivee}
              onChange={handleChange}
              placeholder="Ex: Yaoundé"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
          </div>

          {/* Date */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Date
            </label>
            <input
              type="date"
              name="dateDepart"
              value={form.dateDepart}
              min={new Date().toISOString().split('T')[0]}
              onChange={handleChange}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
          </div>

          {/* Nombre de places */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Places
            </label>
            <select
              name="nombrePlaces"
              value={form.nombrePlaces}
              onChange={handleChange}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
            >
              {[1, 2, 3, 4, 5].map(n => (
                <option key={n} value={n}>{n} place{n > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>

          {/* Bouton recherche */}
          <div className="lg:col-span-1 flex items-end">
            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
            >
              <Search size={16} />
              {isPending ? 'Recherche...' : 'Rechercher'}
            </button>
          </div>
        </form>
      </div>

      {/* ============================================================
          RÉSULTATS
          ============================================================ */}
      {isPending && <LoadingSpinner message="Recherche des trajets disponibles..." />}

      {isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 text-center">
          Une erreur s'est produite. Veuillez réessayer.
        </div>
      )}

      {/* Résultats de la recherche */}
      {!isPending && data && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">
              {trajets.length === 0
                ? 'Aucun trajet trouvé'
                : `${trajets.length} trajet${trajets.length > 1 ? 's' : ''} trouvé${trajets.length > 1 ? 's' : ''}`}
            </h2>
            {trajets.length > 0 && (
              <p className="text-sm text-slate-500">
                {form.villeDepart} → {form.villeArrivee} · {form.nombrePlaces} place{form.nombrePlaces > 1 ? 's' : ''}
              </p>
            )}
          </div>

          {trajets.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl p-12 text-center">
              <div className="text-5xl mb-4">🚌</div>
              <p className="text-slate-600 font-medium mb-2">Aucun trajet disponible</p>
              <p className="text-slate-400 text-sm">
                Essayez une autre date ou destination
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {trajets.map(trajet => (
                <TrajetCard key={trajet.id} trajet={trajet} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* État initial (avant première recherche) */}
      {!isPending && !data && (
        <div className="bg-slate-50 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-slate-600 font-medium mb-2">Entrez vos critères de recherche</p>
          <p className="text-slate-400 text-sm">
            Remplissez le formulaire ci-dessus pour trouver votre trajet
          </p>
        </div>
      )}
    </div>
  )
}
