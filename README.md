# gestion-bus-front
# 🚌 BusCam Frontend — React 18 + Vite

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![React Query](https://img.shields.io/badge/React%20Query-5-FF4154?style=flat&logo=reactquery)](https://tanstack.com/query)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat&logo=vercel)](https://vercel.com/)

Interface utilisateur de la plateforme **BusCam** — réservation de billets de bus interurbains au Cameroun.

---

## 📋 Table des Matières

- [À propos](#-à-propos)
- [Technologies](#-technologies)
- [Pages & Fonctionnalités](#-pages--fonctionnalités)
- [Prérequis](#-prérequis)
- [Installation](#-installation)
- [Variables d'environnement](#-variables-denvironnement)
- [Structure du projet](#-structure-du-projet)
- [Déploiement Vercel](#-déploiement-vercel)
- [Auteur](#-auteur)

---

## 📖 À propos

BusCam Frontend est une Single Page Application (SPA) React qui propose :
- **Recherche de trajets** par ville, date et nombre de places
- **Réservation en ligne** avec sélection du mode de paiement Mobile Money
- **Espace client** pour gérer et annuler ses billets
- **Dashboard admin** pour créer/gérer les trajets
- **Authentification JWT** avec gestion automatique du token
- **Design responsive** avec Tailwind CSS

---

## 🛠️ Technologies

| Technologie | Version | Usage |
|------------|---------|-------|
| React | 18.3 | Framework UI, composants |
| Vite | 5.2 | Build tool ultra-rapide |
| React Router DOM | 6.22 | Navigation SPA |
| TanStack Query | 5.28 | Gestion état serveur + cache |
| Axios | 1.6 | Requêtes HTTP + intercepteurs JWT |
| React Hook Form | 7.51 | Formulaires validés |
| Tailwind CSS | 3.4 | Styles utilitaires |
| react-hot-toast | 2.4 | Notifications |
| date-fns | 3.3 | Formatage des dates |
| lucide-react | 0.363 | Icônes |

---

## 📱 Pages & Fonctionnalités

| Page | Route | Accès | Description |
|------|-------|-------|-------------|
| Accueil | `/` | Public | Liste trajets + formulaire recherche rapide |
| Recherche | `/recherche` | Public | Résultats filtrés par critères |
| Connexion | `/login` | Public | Formulaire avec react-hook-form |
| Inscription | `/register` | Public | Validation email, téléphone camerounais |
| Réservation | `/reservation/:id` | Connecté | Choix places + mode paiement Mobile Money |
| Mes billets | `/mes-reservations` | Connecté | Historique paginé + annulation |
| Dashboard Admin | `/admin` | ADMIN | Statistiques + gestion trajets |

---

## ✅ Prérequis

- **Node.js 18+** — `node -v`
- **npm** — `npm -v`
- **BusCam Backend** démarré sur `http://localhost:8080`

---

## 🚀 Installation

```bash
# 1. Cloner le repository
git clone https://github.com/Mori-yim/buscam-frontend.git
cd buscam-frontend

# 2. Installer les dépendances
npm install

# 3. Lancer en développement
npm run dev
# → http://localhost:5173

# 4. Build de production
npm run build
# → dossier dist/ prêt pour Vercel
```

---

## ⚙️ Variables d'environnement

Créer un fichier `.env.local` à la racine :

```env
# URL de l'API Spring Boot
# En développement : laisser vide (proxy Vite gère la redirection)
# En production : URL Railway de votre API
VITE_API_URL=https://votre-api.railway.app/api/v1
```

> En développement, le proxy Vite (`vite.config.js`) redirige automatiquement `/api/*` vers `localhost:8080`. Aucune configuration supplémentaire nécessaire.

---

## 🗂️ Structure du projet

```
buscam-frontend/
├── src/
│   ├── main.jsx              ← Point d'entrée (providers globaux)
│   ├── App.jsx               ← Router + routes protégées
│   ├── index.css             ← Tailwind CSS directives
│   ├── context/
│   │   └── AuthContext.jsx   ← État auth global (useAuth hook)
│   ├── services/
│   │   └── api.js            ← Axios instance + intercepteurs JWT
│   ├── components/
│   │   ├── Navbar.jsx        ← Navigation adaptative
│   │   ├── TrajetCard.jsx    ← Carte affichage trajet
│   │   └── LoadingSpinner.jsx
│   └── pages/
│       ├── HomePage.jsx      ← Accueil + recherche rapide
│       ├── SearchPage.jsx    ← Résultats de recherche
│       ├── LoginPage.jsx     ← Connexion
│       ├── RegisterPage.jsx  ← Inscription
│       ├── ReservationPage.jsx ← Tunnel de réservation
│       ├── MesReservationsPage.jsx ← Mes billets
│       └── AdminPage.jsx     ← Dashboard administrateur
├── index.html
├── vite.config.js            ← Proxy dev + build config
├── tailwind.config.js
├── postcss.config.js
├── vercel.json               ← Routing SPA pour Vercel
└── package.json
```

---

## 🔑 Concepts React illustrés

### Context API — AuthContext
```jsx
// Partage l'état d'authentification dans toute l'app
const { user, isAuthenticated, isAdmin, login, logout } = useAuth()
```

### React Query — useQuery & useMutation
```jsx
// GET avec cache automatique
const { data, isLoading } = useQuery({
  queryKey: ['trajets'],
  queryFn: () => trajetApi.getTrajets(),
})

// POST avec invalidation du cache
const { mutate } = useMutation({
  mutationFn: (data) => rdvApi.creer(data),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['trajets'] })
})
```

### Routes protégées
```jsx
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}
```

---

## 👥 Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| 👔 Admin | admin@buscam.cm | Admin123! |
| 👤 Client | jean.kamga@gmail.com | Client123! |

---

## ☁️ Déploiement Vercel

```bash
# 1. Pousser sur GitHub
git push origin main

# 2. Connecter Vercel à votre repo GitHub
# 3. Paramètres de build (auto-détectés par Vercel) :
#    Framework : Vite
#    Build Command : npm run build
#    Output Directory : dist

# 4. Variables d'environnement sur Vercel :
VITE_API_URL=https://votre-api.railway.app/api/v1

# 5. Le fichier vercel.json assure le routing React Router :
# { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

---

## 👨‍💻 Auteur

**Mori (YIMFACK MORINO)**
- 🎓 Étudiant en Licence DAP — Université de Douala, Cameroun
- 🐙 GitHub : [@Mori-yim](https://github.com/Mori-yim)

---

*Projet réalisé dans le cadre du portfolio technique pour candidature développeur Full-Stack.*
