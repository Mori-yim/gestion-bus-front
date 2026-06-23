// src/pages/AdminPage.jsx
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { LayoutDashboard, Plus, Bus, Users, Ticket, XCircle, CheckCircle } from 'lucide-react'
import { trajetApi } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

/**
 * ================================================================
 * PAGE ADMIN - DASHBOARD
 * ================================================================
 *
 * Fonctionnalités :
 *   1. Statistiques globales (trajets, places, etc.)
 *   2. Liste de tous les trajets avec gestion
 *   3. Formulaire de création d'un nouveau trajet
 *
 * Accessible uniquement aux utilisateurs avec le rôle ADMIN
 * (protégé dans App.jsx via <ProtectedRoute adminOnly>)
 * ================================================================
 */
export default function AdminPage() {
  const queryClient = useQueryClient()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [activeTab, setActiveTab] = useState('trajets') // 'trajets' | 'stats'

  // ============================================================
  // DONNÉES
  // ============================================================

  const { data: trajetsData, isLoading } = useQuery({
    queryKey: ['admin-trajets'],
    queryFn: () => trajetApi.getTrajets(),
  })

  const trajets = trajetsData?.data?.data || []

  // Statistiques calculées côté frontend
  const stats = {
    totalTrajets: trajets.length,
    trajetsActifs: trajets.filter(t => t.statut === 'PROGRAMME').length,
    totalPlaces: trajets.reduce((sum, t) => sum + t.placesTotal, 0),
    placesVendues: trajets.reduce((sum, t) => sum + (t.placesTotal - t.placesDisponibles), 0),
    revenuEstime: trajets.reduce(
      (sum, t) => sum + (t.placesTotal - t.placesDisponibles) * t.prix, 0
    ),
  }

  // ============================================================
  // MUTATIONS
  // ============================================================

  // Créer un trajet
  const { mutate: createTrajet, isPending: isCreating } = useMutation({
    mutationFn: (data) => trajetApi.createTrajet(data),
    onSuccess: () => {
      toast.success('Trajet créé avec succès !')
      setShowCreateForm(false)
      reset()
      queryClient.invalidateQueries({ queryKey: ['admin-trajets'] })
      queryClient.invalidateQueries({ queryKey: ['trajets'] })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création')
    },
  })

  // Annuler un trajet
  const { mutate: annulerTrajet } = useMutation({
    mutationFn: (id) => trajetApi.annulerTrajet(id),
    onSuccess: () => {
      toast.success('Trajet annulé')
      queryClient.invalidateQueries({ queryKey: ['admin-trajets'] })
      queryClient.invalidateQueries({ queryKey: ['trajets'] })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'annulation')
    },
  })

  // ============================================================
  // FORMULAIRE (react-hook-form)
  // ============================================================

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: {
      placesTotal: 45,
      compagnie: '',
      prix: '',
    }
  })

  const onSubmitTrajet = (data) => {
    createTrajet({
      villeDepart: data.villeDepart,
      villeArrivee: data.villeArrivee,
      dateDepart: data.dateDepart + ':00',   // Ajouter secondes pour LocalDateTime
      dateArrivee: data.dateArrivee + ':00',
      prix: parseFloat(data.prix),
      placesTotal: parseInt(data.placesTotal),
      compagnie: data.compagnie,
      numeroBus: data.numeroBus || null,
    })
  }

  const handleAnnuler = (id, trajet) => {
    const label = `${trajet.villeDepart} → ${trajet.villeArrivee}`
    if (window.confirm(`Annuler le trajet "${label}" ? Les passagers seront remboursés.`)) {
      annulerTrajet(id)
    }
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* En-tête Admin */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <LayoutDashboard size={28} className="text-orange-500" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
            <p className="text-slate-500 text-sm">Gestion de la plateforme BusCam</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors"
        >
          <Plus size={18} />
          Nouveau trajet
        </button>
      </div>

      {/* ============================================================
          STATISTIQUES
          ============================================================ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Trajets actifs',
            value: stats.trajetsActifs,
            total: `/ ${stats.totalTrajets} total`,
            Icon: Bus,
            color: 'text-blue-500 bg-blue-50'
          },
          {
            label: 'Places vendues',
            value: stats.placesVendues,
            total: `/ ${stats.totalPlaces} total`,
            Icon: Ticket,
            color: 'text-green-500 bg-green-50'
          },
          {
            label: 'Taux remplissage',
            value: stats.totalPlaces > 0
              ? `${Math.round((stats.placesVendues / stats.totalPlaces) * 100)}%`
              : '0%',
            total: 'occupation moyenne',
            Icon: Users,
            color: 'text-purple-500 bg-purple-50'
          },
          {
            label: 'Revenu estimé',
            value: stats.revenuEstime.toLocaleString('fr-CM'),
            total: 'FCFA générés',
            Icon: () => <span className="text-xl">💰</span>,
            color: 'text-orange-500 bg-orange-50'
          },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
            <div className={`inline-flex p-2 rounded-xl mb-3 ${stat.color}`}>
              <stat.Icon size={20} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{stat.total}</p>
            <p className="text-sm text-slate-600 mt-1 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ============================================================
          MODAL CRÉATION TRAJET
          ============================================================ */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Créer un nouveau trajet</h2>
              <button
                onClick={() => { setShowCreateForm(false); reset() }}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <XCircle size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmitTrajet)} className="p-6 space-y-4">

              {/* Villes */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Ville de départ *
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Douala"
                    {...register('villeDepart', { required: 'Obligatoire' })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.villeDepart ? 'border-red-400' : 'border-slate-200'}`}
                  />
                  {errors.villeDepart && <p className="text-red-500 text-xs mt-1">{errors.villeDepart.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Ville d'arrivée *
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Yaoundé"
                    {...register('villeArrivee', { required: 'Obligatoire' })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.villeArrivee ? 'border-red-400' : 'border-slate-200'}`}
                  />
                  {errors.villeArrivee && <p className="text-red-500 text-xs mt-1">{errors.villeArrivee.message}</p>}
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Date & heure de départ *
                  </label>
                  <input
                    type="datetime-local"
                    {...register('dateDepart', { required: 'Obligatoire' })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.dateDepart ? 'border-red-400' : 'border-slate-200'}`}
                  />
                  {errors.dateDepart && <p className="text-red-500 text-xs mt-1">{errors.dateDepart.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Date & heure d'arrivée *
                  </label>
                  <input
                    type="datetime-local"
                    {...register('dateArrivee', { required: 'Obligatoire' })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.dateArrivee ? 'border-red-400' : 'border-slate-200'}`}
                  />
                  {errors.dateArrivee && <p className="text-red-500 text-xs mt-1">{errors.dateArrivee.message}</p>}
                </div>
              </div>

              {/* Prix + Places */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Prix (FCFA) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    placeholder="5000"
                    {...register('prix', {
                      required: 'Obligatoire',
                      min: { value: 0.01, message: 'Prix doit être positif' }
                    })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.prix ? 'border-red-400' : 'border-slate-200'}`}
                  />
                  {errors.prix && <p className="text-red-500 text-xs mt-1">{errors.prix.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Nombre de places *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    {...register('placesTotal', {
                      required: 'Obligatoire',
                      min: { value: 1, message: 'Min 1 place' }
                    })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.placesTotal ? 'border-red-400' : 'border-slate-200'}`}
                  />
                  {errors.placesTotal && <p className="text-red-500 text-xs mt-1">{errors.placesTotal.message}</p>}
                </div>
              </div>

              {/* Compagnie + Numéro bus */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Compagnie *
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Général Express"
                    {...register('compagnie', { required: 'Obligatoire' })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.compagnie ? 'border-red-400' : 'border-slate-200'}`}
                  />
                  {errors.compagnie && <p className="text-red-500 text-xs mt-1">{errors.compagnie.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Numéro du bus <span className="text-slate-400 font-normal">(optionnel)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: LT-456-CD"
                    {...register('numeroBus')}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Boutons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowCreateForm(false); reset() }}
                  className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-3 rounded-xl transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 rounded-xl transition-colors"
                >
                  {isCreating ? 'Création...' : 'Créer le trajet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          LISTE DES TRAJETS
          ============================================================ */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Tous les trajets</h2>
        </div>

        {isLoading ? (
          <div className="p-8"><LoadingSpinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 text-left">Trajet</th>
                  <th className="px-5 py-3 text-left">Date départ</th>
                  <th className="px-5 py-3 text-left">Compagnie</th>
                  <th className="px-5 py-3 text-right">Prix</th>
                  <th className="px-5 py-3 text-center">Places</th>
                  <th className="px-5 py-3 text-center">Statut</th>
                  <th className="px-5 py-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trajets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                      Aucun trajet enregistré
                    </td>
                  </tr>
                ) : (
                  trajets.map((trajet) => {
                    const placesVendues = trajet.placesTotal - trajet.placesDisponibles
                    const tauxRemplissage = Math.round((placesVendues / trajet.placesTotal) * 100)

                    return (
                      <tr key={trajet.id} className="hover:bg-slate-50 transition-colors">

                        {/* Trajet */}
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900 text-sm">
                            {trajet.villeDepart} → {trajet.villeArrivee}
                          </p>
                          <p className="text-xs text-slate-400">{trajet.dureeHeures}h de trajet</p>
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4 text-sm text-slate-600">
                          <p>{format(new Date(trajet.dateDepart), 'dd/MM/yyyy', { locale: fr })}</p>
                          <p className="text-xs text-slate-400">
                            {format(new Date(trajet.dateDepart), 'HH:mm')} →{' '}
                            {format(new Date(trajet.dateArrivee), 'HH:mm')}
                          </p>
                        </td>

                        {/* Compagnie */}
                        <td className="px-5 py-4 text-sm text-slate-600">{trajet.compagnie}</td>

                        {/* Prix */}
                        <td className="px-5 py-4 text-right font-semibold text-sm text-orange-600">
                          {trajet.prix?.toLocaleString('fr-CM')} FCFA
                        </td>

                        {/* Places + barre de remplissage */}
                        <td className="px-5 py-4">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-xs text-slate-600 font-medium">
                              {placesVendues}/{trajet.placesTotal}
                            </span>
                            <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  tauxRemplissage >= 80 ? 'bg-red-400' :
                                  tauxRemplissage >= 50 ? 'bg-orange-400' : 'bg-green-400'
                                }`}
                                style={{ width: `${tauxRemplissage}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-400">{tauxRemplissage}%</span>
                          </div>
                        </td>

                        {/* Statut */}
                        <td className="px-5 py-4 text-center">
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full
                            ${trajet.statut === 'PROGRAMME' ? 'bg-green-100 text-green-700' :
                              trajet.statut === 'ANNULE' ? 'bg-red-100 text-red-700' :
                              trajet.statut === 'EN_COURS' ? 'bg-blue-100 text-blue-700' :
                              'bg-slate-100 text-slate-600'}`}>
                            {trajet.statut === 'PROGRAMME' && <CheckCircle size={10} />}
                            {trajet.statut === 'ANNULE' && <XCircle size={10} />}
                            {trajet.statut}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="px-5 py-4 text-center">
                          {trajet.statut === 'PROGRAMME' && (
                            <button
                              onClick={() => handleAnnuler(trajet.id, trajet)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 text-xs px-3 py-1.5 rounded-lg transition-colors font-medium"
                            >
                              Annuler
                            </button>
                          )}
                          {trajet.statut !== 'PROGRAMME' && (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
