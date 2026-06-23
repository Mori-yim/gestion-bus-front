// src/pages/RegisterPage.jsx
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Bus } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors }, watch } = useForm()

  // watch('password') permet de récupérer la valeur du champ password en temps réel
  // Utile pour valider que "confirmer mot de passe" correspond
  const password = watch('password')

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      await registerUser({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        phone: data.phone || undefined,
      })
      toast.success('Compte créé avec succès ! Bienvenue 🎉')
      navigate('/')
    } catch (error) {
      const message = error.response?.data?.message || "Erreur lors de l'inscription"
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Bus size={32} className="text-orange-500" />
            BusCam
          </div>
          <p className="text-slate-500 mt-2">Créez votre compte gratuitement</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Prénom + Nom sur la même ligne */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Prénom</label>
                <input
                  type="text"
                  placeholder="Jean"
                  {...register('firstName', { required: 'Prénom obligatoire' })}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.firstName ? 'border-red-400' : 'border-slate-200'}`}
                />
                {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Nom</label>
                <input
                  type="text"
                  placeholder="Kamga"
                  {...register('lastName', { required: 'Nom obligatoire' })}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.lastName ? 'border-red-400' : 'border-slate-200'}`}
                />
                {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                placeholder="votre@email.com"
                {...register('email', {
                  required: 'Email obligatoire',
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Email invalide' }
                })}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.email ? 'border-red-400' : 'border-slate-200'}`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Téléphone */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Téléphone <span className="text-slate-400 font-normal">(optionnel)</span>
              </label>
              <input
                type="tel"
                placeholder="+237 6XX XXX XXX"
                {...register('phone', {
                  pattern: {
                    value: /^(\+237)?[6][5-9][0-9]{7}$/,
                    message: 'Numéro camerounais invalide'
                  }
                })}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.phone ? 'border-red-400' : 'border-slate-200'}`}
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Mot de passe</label>
              <input
                type="password"
                placeholder="••••••••"
                {...register('password', {
                  required: 'Mot de passe obligatoire',
                  minLength: { value: 6, message: 'Minimum 6 caractères' }
                })}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.password ? 'border-red-400' : 'border-slate-200'}`}
              />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* Confirmer mot de passe */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirmer le mot de passe</label>
              <input
                type="password"
                placeholder="••••••••"
                {...register('confirmPassword', {
                  required: 'Confirmation obligatoire',
                  validate: (value) => value === password || 'Les mots de passe ne correspondent pas'
                })}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${errors.confirmPassword ? 'border-red-400' : 'border-slate-200'}`}
              />
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 rounded-xl transition-colors mt-2"
            >
              {isLoading ? 'Création du compte...' : 'Créer mon compte'}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          Déjà inscrit ?{' '}
          <Link to="/login" className="text-orange-500 hover:underline font-medium">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}
