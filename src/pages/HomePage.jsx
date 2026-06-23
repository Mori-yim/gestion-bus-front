// src/pages/HomePage.jsx
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Bus, Search, Shield, Clock } from 'lucide-react'
import { trajetApi } from '../services/api'
import TrajetCard from '../components/TrajetCard'
import LoadingSpinner from '../components/LoadingSpinner'

/**
 * ================================================================
 * PAGE D'ACCUEIL
 * ================================================================
 *
 * Contient :
 *   1. Hero avec formulaire de recherche rapide
 *   2. Section "Pourquoi BusCam ?"
 *   3. Liste des trajets disponibles (via React Query)
 * ================================================================
 */
export default function HomePage() {
  const navigate = useNavigate()
  const [searchForm, setSearchForm] = useState({
    villeDepart: '',
    villeArrivee: '',
    dateDepart: '',
  })

  /**
   * useQuery : hook React Query pour fetcher les données.
   * Gère automatiquement :
   *   - Le chargement (isLoading)
   *   - Le cache (re-fetch seulement si données périmées)
   *   - Les erreurs (isError)
   *   - Le refetch
   */
  const { data, isLoading, isError } = useQuery({
    queryKey: ['trajets'],                    // Clé de cache unique
    queryFn: () => trajetApi.getTrajets(),   // Fonction qui fetch les données
  })

  const trajets = data?.data?.data || []

  const handleSearch = (e) => {
    e.preventDefault()
    // Passer les critères via l'URL state
    navigate('/recherche', { state: searchForm })
  }

  return (
    <div>
      {/* ============================================================
          HERO SECTION
          ============================================================ */}
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            <Bus size={48} className="text-orange-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Voyagez partout au <span className="text-orange-400">Cameroun</span>
          </h1>
          <p className="text-slate-300 text-lg mb-10">
            Réservez votre billet de bus en quelques clics. Rapide, sécurisé, fiable.
          </p>

          {/* Formulaire de recherche rapide */}
          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl p-4 md:p-6 grid grid-cols-1 md:grid-cols-4 gap-4"
          >
            <div className="text-left">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Départ
              </label>
              <input
                type="text"
                placeholder="Ex: Douala"
                value={searchForm.villeDepart}
                onChange={(e) => setSearchForm(p => ({ ...p, villeDepart: e.target.value }))}
                className="w-full mt-1 text-slate-900 text-sm border-b border-slate-200 py-1 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div className="text-left">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Arrivée
              </label>
              <input
                type="text"
                placeholder="Ex: Yaoundé"
                value={searchForm.villeArrivee}
                onChange={(e) => setSearchForm(p => ({ ...p, villeArrivee: e.target.value }))}
                className="w-full mt-1 text-slate-900 text-sm border-b border-slate-200 py-1 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div className="text-left">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Date
              </label>
              <input
                type="date"
                value={searchForm.dateDepart}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSearchForm(p => ({ ...p, dateDepart: e.target.value }))}
                className="w-full mt-1 text-slate-900 text-sm border-b border-slate-200 py-1 focus:outline-none focus:border-orange-500"
              />
            </div>
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl px-6 py-3 flex items-center justify-center gap-2 transition-colors md:mt-4"
            >
              <Search size={18} />
              Rechercher
            </button>
          </form>
        </div>
      </section>

      {/* ============================================================
          AVANTAGES
          ============================================================ */}
      <section className="py-12 bg-orange-50">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {[
            { icon: <Search size={32} className="text-orange-500 mx-auto mb-3" />, titre: 'Recherche facile', desc: 'Trouvez votre trajet en quelques secondes parmi des dizaines de destinations' },
            { icon: <Shield size={32} className="text-orange-500 mx-auto mb-3" />, titre: 'Paiement sécurisé', desc: 'MTN Mobile Money, Orange Money ou carte bancaire, en toute sécurité' },
            { icon: <Clock size={32} className="text-orange-500 mx-auto mb-3" />, titre: '24h/24 disponible', desc: 'Réservez à toute heure depuis votre téléphone ou ordinateur' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
              {item.icon}
              <h3 className="font-bold text-slate-900 text-lg mb-2">{item.titre}</h3>
              <p className="text-slate-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================
          LISTE DES TRAJETS DISPONIBLES
          ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Prochains départs</h2>
        <p className="text-slate-500 mb-8">Places disponibles pour les jours à venir</p>

        {isLoading && <LoadingSpinner message="Chargement des trajets..." />}

        {isError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 text-center">
            Impossible de charger les trajets. Vérifiez votre connexion.
          </div>
        )}

        {!isLoading && !isError && (
          <div className="grid grid-cols-1 gap-4">
            {trajets.length === 0 ? (
              <p className="text-slate-400 text-center py-8">Aucun trajet disponible pour l'instant</p>
            ) : (
              trajets.map((trajet) => (
                <TrajetCard key={trajet.id} trajet={trajet} />
              ))
            )}
          </div>
        )}
      </section>
    </div>
  )
}
