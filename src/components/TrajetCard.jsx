// src/components/TrajetCard.jsx
import { useNavigate } from 'react-router-dom'
import { Clock, Users, MapPin, Building2 } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

/**
 * ================================================================
 * COMPOSANT CARTE TRAJET
 * ================================================================
 *
 * Affiche les informations d'un trajet et le bouton de réservation.
 * Reçoit un objet "trajet" en prop.
 *
 * Props :
 *   trajet : { id, villeDepart, villeArrivee, dateDepart, prix,
 *              placesDisponibles, compagnie, dureeHeures }
 * ================================================================
 */
export default function TrajetCard({ trajet }) {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  /**
   * Redirige vers la page de réservation
   * Si non connecté → redirige vers login avec message
   */
  const handleReserver = () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour réserver')
      navigate('/login')
      return
    }
    navigate(`/reservation/${trajet.id}`)
  }

  // Formater la date : "Lun. 25 déc. 2024"
  const dateFormatee = format(new Date(trajet.dateDepart), 'EEE dd MMM yyyy', { locale: fr })
  const heureDepart = format(new Date(trajet.dateDepart), 'HH:mm')
  const heureArrivee = format(new Date(trajet.dateArrivee), 'HH:mm')

  // Couleur selon disponibilité
  const dispoColor = trajet.placesDisponibles > 10
    ? 'text-green-600 bg-green-50'
    : trajet.placesDisponibles > 0
    ? 'text-orange-600 bg-orange-50'
    : 'text-red-600 bg-red-50'

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow p-5">

      {/* En-tête : départ → arrivée */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3 flex-1">

          {/* Ville départ */}
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-900">{heureDepart}</p>
            <p className="text-sm font-semibold text-slate-700 flex items-center gap-1">
              <MapPin size={12} className="text-orange-500" />
              {trajet.villeDepart}
            </p>
          </div>

          {/* Flèche + durée */}
          <div className="flex-1 flex flex-col items-center">
            <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
              <Clock size={12} />
              <span>{trajet.dureeHeures}h</span>
            </div>
            <div className="w-full flex items-center">
              <div className="h-px bg-slate-300 flex-1" />
              <div className="w-2 h-2 rounded-full bg-orange-500 mx-1" />
              <div className="h-px bg-slate-300 flex-1" />
            </div>
          </div>

          {/* Ville arrivée */}
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-900">{heureArrivee}</p>
            <p className="text-sm font-semibold text-slate-700 flex items-center gap-1">
              <MapPin size={12} className="text-slate-400" />
              {trajet.villeArrivee}
            </p>
          </div>
        </div>

        {/* Prix */}
        <div className="text-right ml-4">
          <p className="text-2xl font-bold text-orange-600">
            {trajet.prix.toLocaleString('fr-CM')}
          </p>
          <p className="text-xs text-slate-500">FCFA / pers.</p>
        </div>
      </div>

      {/* Infos secondaires */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div className="flex items-center gap-4 text-sm text-slate-500">
          {/* Compagnie */}
          <span className="flex items-center gap-1">
            <Building2 size={14} />
            {trajet.compagnie}
          </span>

          {/* Date */}
          <span className="text-slate-400">{dateFormatee}</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Places disponibles */}
          <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${dispoColor}`}>
            <Users size={12} />
            {trajet.placesDisponibles} places
          </span>

          {/* Bouton réserver */}
          <button
            onClick={handleReserver}
            disabled={trajet.placesDisponibles === 0}
            className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed
                       text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            {trajet.placesDisponibles === 0 ? 'Complet' : 'Réserver'}
          </button>
        </div>
      </div>
    </div>
  )
}
