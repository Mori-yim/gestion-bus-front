// src/pages/ReservationPage.jsx
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { MapPin, Clock, Users, CreditCard, Smartphone, CheckCircle } from 'lucide-react'
import { trajetApi, reservationApi } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

/**
 * ================================================================
 * PAGE DE RÉSERVATION
 * ================================================================
 *
 * Flux :
 *   1. Charge les détails du trajet via useQuery
 *   2. L'utilisateur choisit le nombre de places et le paiement
 *   3. useMutation envoie la réservation à l'API
 *   4. Affiche la confirmation avec le numéro de billet
 * ================================================================
 */
export default function ReservationPage() {
  const { trajetId } = useParams()
  const navigate = useNavigate()

  const [nombrePlaces, setNombrePlaces] = useState(1)
  const [modePaiement, setModePaiement] = useState('MTN_MOBILE_MONEY')
  const [confirmation, setConfirmation] = useState(null) // Résultat après réservation

  // Charger les détails du trajet
  const { data: trajetData, isLoading } = useQuery({
    queryKey: ['trajet', trajetId],
    queryFn: () => trajetApi.getTrajet(trajetId),
  })

  const trajet = trajetData?.data?.data

  // Mutation pour créer la réservation
  const { mutate: reserver, isPending } = useMutation({
    mutationFn: (data) => reservationApi.creerReservation(data),
    onSuccess: (response) => {
      setConfirmation(response.data.data)
      toast.success('Réservation confirmée ! 🎉')
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Erreur lors de la réservation'
      toast.error(message)
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    reserver({
      trajetId: parseInt(trajetId),
      nombrePlaces,
      modePaiement,
    })
  }

  // ============================================================
  // ÉCRAN DE CONFIRMATION (après réservation réussie)
  // ============================================================
  if (confirmation) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-8">
          <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Réservation confirmée !</h2>
          <p className="text-slate-500 mb-6">Votre billet a été généré avec succès</p>

          {/* Détails du billet */}
          <div className="bg-orange-50 rounded-xl p-5 mb-6 text-left space-y-3">
            <div className="text-center">
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Numéro de billet</p>
              <p className="text-2xl font-mono font-bold text-orange-600">{confirmation.numeroBillet}</p>
            </div>
            <hr className="border-orange-200" />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-slate-400 text-xs">Trajet</p>
                <p className="font-semibold">{confirmation.trajet?.villeDepart} → {confirmation.trajet?.villeArrivee}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Places</p>
                <p className="font-semibold">{confirmation.nombrePlaces}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Montant payé</p>
                <p className="font-semibold text-orange-600">{confirmation.montantTotal?.toLocaleString('fr-CM')} FCFA</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Statut</p>
                <span className="inline-block bg-green-100 text-green-700 text-xs font-medium px-2 py-0.5 rounded-full">
                  Confirmé
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/mes-reservations')}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              Voir mes billets
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-3 rounded-xl transition-colors"
            >
              Accueil
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) return <LoadingSpinner message="Chargement du trajet..." />
  if (!trajet) return <div className="text-center py-16 text-slate-500">Trajet non trouvé</div>

  const montantTotal = (trajet.prix * nombrePlaces).toLocaleString('fr-CM')

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Finaliser la réservation</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ============================================================
            DÉTAILS DU TRAJET
            ============================================================ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-900 mb-5">Détails du trajet</h2>

          {/* Itinéraire */}
          <div className="flex items-center gap-4 mb-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-slate-900">
                {format(new Date(trajet.dateDepart), 'HH:mm')}
              </p>
              <p className="text-sm font-medium text-slate-700 flex items-center gap-1 mt-1">
                <MapPin size={12} className="text-orange-500" />
                {trajet.villeDepart}
              </p>
            </div>

            <div className="flex-1 text-center">
              <p className="text-xs text-slate-400 flex items-center justify-center gap-1 mb-1">
                <Clock size={12} />
                {trajet.dureeHeures}h de trajet
              </p>
              <div className="h-px bg-slate-200" />
            </div>

            <div className="text-center">
              <p className="text-3xl font-bold text-slate-900">
                {format(new Date(trajet.dateArrivee), 'HH:mm')}
              </p>
              <p className="text-sm font-medium text-slate-700 flex items-center gap-1 mt-1">
                <MapPin size={12} className="text-slate-400" />
                {trajet.villeArrivee}
              </p>
            </div>
          </div>

          {/* Infos */}
          <div className="space-y-2 text-sm text-slate-600 border-t border-slate-100 pt-4">
            <div className="flex justify-between">
              <span className="text-slate-400">Date</span>
              <span className="font-medium">
                {format(new Date(trajet.dateDepart), 'EEEE dd MMMM yyyy', { locale: fr })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Compagnie</span>
              <span className="font-medium">{trajet.compagnie}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Bus</span>
              <span className="font-medium">{trajet.numeroBus || 'Non précisé'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Places restantes</span>
              <span className="font-medium text-green-600 flex items-center gap-1">
                <Users size={14} />
                {trajet.placesDisponibles}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-slate-100">
              <span>Prix / personne</span>
              <span className="text-orange-600">{trajet.prix?.toLocaleString('fr-CM')} FCFA</span>
            </div>
          </div>
        </div>

        {/* ============================================================
            FORMULAIRE DE RÉSERVATION
            ============================================================ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-900 mb-5">Votre réservation</h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Nombre de places */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nombre de places
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setNombrePlaces(Math.max(1, nombrePlaces - 1))}
                  className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 font-bold text-slate-600 transition-colors"
                >
                  −
                </button>
                <span className="text-xl font-bold text-slate-900 w-8 text-center">{nombrePlaces}</span>
                <button
                  type="button"
                  onClick={() => setNombrePlaces(Math.min(trajet.placesDisponibles, nombrePlaces + 1))}
                  className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 font-bold text-slate-600 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Mode de paiement */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">
                Mode de paiement
              </label>
              <div className="space-y-2">
                {[
                  { value: 'MTN_MOBILE_MONEY', label: 'MTN Mobile Money', icon: <Smartphone size={18} className="text-yellow-500" /> },
                  { value: 'ORANGE_MONEY', label: 'Orange Money', icon: <Smartphone size={18} className="text-orange-500" /> },
                  { value: 'CARTE_BANCAIRE', label: 'Carte bancaire', icon: <CreditCard size={18} className="text-blue-500" /> },
                  { value: 'ESPECES', label: 'Espèces (à la gare)', icon: <span className="text-sm">💵</span> },
                ].map(option => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all
                      ${modePaiement === option.value
                        ? 'border-orange-400 bg-orange-50'
                        : 'border-slate-200 hover:border-slate-300'}`}
                  >
                    <input
                      type="radio"
                      name="modePaiement"
                      value={option.value}
                      checked={modePaiement === option.value}
                      onChange={(e) => setModePaiement(e.target.value)}
                      className="text-orange-500"
                    />
                    {option.icon}
                    <span className="text-sm font-medium text-slate-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Récapitulatif du montant */}
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="flex justify-between text-sm text-slate-600 mb-1">
                <span>{trajet.prix?.toLocaleString('fr-CM')} FCFA × {nombrePlaces} place{nombrePlaces > 1 ? 's' : ''}</span>
                <span>{montantTotal} FCFA</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-slate-200 mt-2">
                <span>Total</span>
                <span className="text-orange-600">{montantTotal} FCFA</span>
              </div>
            </div>

            {/* Bouton confirmer */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold py-4 rounded-xl transition-colors text-base"
            >
              {isPending ? 'Traitement...' : `Confirmer et payer ${montantTotal} FCFA`}
            </button>

            <p className="text-xs text-slate-400 text-center">
              En confirmant, vous acceptez les conditions d'utilisation de BusCam
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
