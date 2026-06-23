// src/pages/MesReservationsPage.jsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Ticket, MapPin, Clock, XCircle, CheckCircle, AlertCircle } from 'lucide-react'
import { reservationApi } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

/**
 * ================================================================
 * PAGE MES RÉSERVATIONS
 * ================================================================
 *
 * Affiche toutes les réservations de l'utilisateur connecté.
 * Permet d'annuler une réservation confirmée.
 *
 * useQueryClient : accès au cache React Query pour l'invalider
 *                  et forcer un re-fetch après une mutation.
 * ================================================================
 */
export default function MesReservationsPage() {
  // Accès au client React Query pour invalider le cache
  const queryClient = useQueryClient()

  // Charger les réservations de l'utilisateur
  const { data, isLoading, isError } = useQuery({
    queryKey: ['mes-reservations'],
    queryFn: () => reservationApi.getMesReservations(),
  })

  const reservations = data?.data?.data || []

  // Mutation pour annuler une réservation
  const { mutate: annuler, isPending: isAnnulation } = useMutation({
    mutationFn: (id) => reservationApi.annulerReservation(id),
    onSuccess: () => {
      toast.success('Réservation annulée')
      // Invalider le cache pour recharger la liste automatiquement
      queryClient.invalidateQueries({ queryKey: ['mes-reservations'] })
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Impossible d'annuler cette réservation")
    },
  })

  const handleAnnuler = (id, numeroBillet) => {
    if (window.confirm(`Annuler la réservation ${numeroBillet} ?`)) {
      annuler(id)
    }
  }

  // Configuration des statuts : couleur + icône + libellé
  const statutConfig = {
    EN_ATTENTE:  { color: 'text-yellow-600 bg-yellow-50 border-yellow-200', label: 'En attente', Icon: AlertCircle },
    CONFIRMEE:   { color: 'text-green-600 bg-green-50 border-green-200',   label: 'Confirmée',  Icon: CheckCircle },
    ANNULEE:     { color: 'text-red-600 bg-red-50 border-red-200',         label: 'Annulée',    Icon: XCircle },
    UTILISEE:    { color: 'text-slate-600 bg-slate-50 border-slate-200',   label: 'Utilisée',   Icon: CheckCircle },
  }

  if (isLoading) return <LoadingSpinner message="Chargement de vos réservations..." />

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* En-tête */}
      <div className="flex items-center gap-3 mb-8">
        <Ticket size={28} className="text-orange-500" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes réservations</h1>
          <p className="text-slate-500 text-sm">{reservations.length} billet{reservations.length !== 1 ? 's' : ''} au total</p>
        </div>
      </div>

      {isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 text-center">
          Impossible de charger vos réservations.
        </div>
      )}

      {/* Liste des réservations */}
      {reservations.length === 0 ? (
        <div className="bg-slate-50 rounded-2xl p-16 text-center">
          <div className="text-6xl mb-4">🎫</div>
          <p className="font-semibold text-slate-700 mb-2">Aucune réservation</p>
          <p className="text-slate-400 text-sm mb-6">Vos billets apparaîtront ici après réservation</p>
          <a
            href="/"
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Trouver un trajet
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => {
            const config = statutConfig[reservation.statut] || statutConfig.EN_ATTENTE
            const { Icon } = config
            const trajet = reservation.trajet

            return (
              <div
                key={reservation.id}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
              >
                {/* Bande colorée selon le statut */}
                <div className={`h-1 ${reservation.statut === 'CONFIRMEE' ? 'bg-green-400' : reservation.statut === 'ANNULEE' ? 'bg-red-400' : 'bg-yellow-400'}`} />

                <div className="p-5">
                  {/* En-tête : numéro de billet + statut */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-xs text-slate-400 mb-1">Numéro de billet</p>
                      <p className="font-mono font-bold text-lg text-slate-900">{reservation.numeroBillet}</p>
                    </div>
                    <span className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border ${config.color}`}>
                      <Icon size={12} />
                      {config.label}
                    </span>
                  </div>

                  {/* Détails du trajet */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 rounded-xl p-4 mb-4">
                    {/* Itinéraire */}
                    <div className="sm:col-span-2 flex items-center gap-3">
                      <div className="text-center">
                        <p className="text-xl font-bold text-slate-900">
                          {trajet && format(new Date(trajet.dateDepart), 'HH:mm')}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-0.5">
                          <MapPin size={10} className="text-orange-500" />
                          {trajet?.villeDepart}
                        </p>
                      </div>
                      <div className="flex-1 flex items-center gap-1">
                        <div className="h-px bg-slate-300 flex-1" />
                        <Clock size={12} className="text-slate-400" />
                        <span className="text-xs text-slate-400">{trajet?.dureeHeures}h</span>
                        <div className="h-px bg-slate-300 flex-1" />
                      </div>
                      <div className="text-center">
                        <p className="text-xl font-bold text-slate-900">
                          {trajet && format(new Date(trajet.dateArrivee), 'HH:mm')}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-0.5">
                          <MapPin size={10} className="text-slate-400" />
                          {trajet?.villeArrivee}
                        </p>
                      </div>
                    </div>

                    {/* Montant */}
                    <div className="text-right">
                      <p className="text-xs text-slate-400 mb-1">Montant payé</p>
                      <p className="text-xl font-bold text-orange-600">
                        {reservation.montantTotal?.toLocaleString('fr-CM')} FCFA
                      </p>
                      <p className="text-xs text-slate-400">{reservation.nombrePlaces} place{reservation.nombrePlaces > 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  {/* Pied de carte : date + compagnie + bouton annuler */}
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-slate-400 space-y-0.5">
                      {trajet && (
                        <p>{format(new Date(trajet.dateDepart), 'EEEE dd MMMM yyyy', { locale: fr })}</p>
                      )}
                      <p>{trajet?.compagnie}</p>
                    </div>

                    {/* Bouton annuler (seulement si statut = CONFIRMEE ou EN_ATTENTE) */}
                    {(reservation.statut === 'CONFIRMEE' || reservation.statut === 'EN_ATTENTE') && (
                      <button
                        onClick={() => handleAnnuler(reservation.id, reservation.numeroBillet)}
                        disabled={isAnnulation}
                        className="flex items-center gap-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 text-sm px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <XCircle size={14} />
                        Annuler
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
