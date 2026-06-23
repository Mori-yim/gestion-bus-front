// src/pages/LoginPage.jsx
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Bus, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

/**
 * ================================================================
 * PAGE DE CONNEXION
 * ================================================================
 *
 * Utilise react-hook-form pour :
 *   - Gérer l'état du formulaire sans useState par champ
 *   - Valider les données (required, pattern, minLength...)
 *   - Afficher les erreurs
 *
 * register() : connecte un input à react-hook-form
 * handleSubmit() : valide avant d'appeler notre fonction
 * formState.errors : objet contenant les erreurs de validation
 * ================================================================
 */
export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Initialiser react-hook-form
  const {
    register,           // Connecte les inputs au form
    handleSubmit,       // Valide et soumet
    formState: { errors } // Erreurs de validation
  } = useForm()

  /**
   * Soumission du formulaire
   * handleSubmit() appelle cette fonction seulement si la validation passe
   */
  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      await login(data.email, data.password)
      toast.success('Bienvenue sur BusCam ! 🚌')
      navigate('/')
    } catch (error) {
      const message = error.response?.data?.message || 'Email ou mot de passe incorrect'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Bus size={32} className="text-orange-500" />
            BusCam
          </div>
          <p className="text-slate-500 mt-2">Connectez-vous à votre compte</p>
        </div>

        {/* Carte formulaire */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                placeholder="votre@email.com"
                /* register() connecte l'input à react-hook-form avec les règles de validation */
                {...register('email', {
                  required: "L'email est obligatoire",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Format d'email invalide"
                  }
                })}
                className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition
                  ${errors.email ? 'border-red-400 bg-red-50' : 'border-slate-200'}`}
              />
              {/* Afficher l'erreur si elle existe */}
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Le mot de passe est obligatoire',
                    minLength: { value: 6, message: 'Minimum 6 caractères' }
                  })}
                  className={`w-full px-4 py-3 pr-12 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition
                    ${errors.password ? 'border-red-400 bg-red-50' : 'border-slate-200'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Bouton submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          {/* Compte de démo */}
          <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-500">
            <strong>Démo :</strong> jean.kamga@gmail.com / Client123!
          </div>
        </div>

        {/* Lien inscription */}
        <p className="text-center text-slate-500 text-sm mt-6">
          Pas encore de compte ?{' '}
          <Link to="/register" className="text-orange-500 hover:underline font-medium">
            S'inscrire
          </Link>
        </p>
      </div>
    </div>
  )
}
