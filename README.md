# InfluMarket - Marketplace d'Influenceurs

Une plateforme web complète qui met en relation les marques et les influenceurs pour des collaborations authentiques et performantes.

## 🎯 Objectif

InfluMarket est une marketplace moderne qui permet aux clients (marques, entreprises, freelances) de trouver et collaborer avec des influenceurs (TikTok, Instagram, YouTube, etc.) de manière professionnelle et sécurisée.

## 🛠️ Stack Technique

- **Framework** : Next.js 16 (App Router, TypeScript)
- **Styling** : Tailwind CSS
- **UI Components** : shadcn/ui
- **Icons** : Lucide React
- **Développement** : ESLint, TypeScript

## ✨ Fonctionnalités

### Pour les Clients
- 📊 Dashboard avec statistiques de campagnes
- 🎯 Création et gestion de campagnes
- 🔍 Recherche d'influenceurs avec filtres avancés
- 💬 Messagerie intégrée
- 📈 Suivi des performances

### Pour les Influenceurs
- 👤 Profil détaillé avec réseaux sociaux
- 💰 Gestion des tarifs par type de contenu
- 📥 Réception de demandes de collaboration
- 🎨 Portfolio et statistiques
- ⭐ Système de notation et avis

### Pour les Administrateurs
- 🏢 Dashboard administrateur complet
- 👥 Gestion des utilisateurs
- 🚩 Traitement des signalements
- 📊 Statistiques de la plateforme

## 🚀 Installation et Démarrage

### ✅ Backend et Frontend sont maintenant connectés !

#### Méthode 1: Script Automatique (Recommandé)
Double-cliquez sur `start-all.bat` - Lance backend ET frontend automatiquement

#### Méthode 2: Manuel

**1. Cloner le projet**
```bash
git clone [url-du-repo]
cd influencer-marketplace
```

**2. Installer les dépendances**
```bash
# Frontend
npm install

# Backend
cd backend
npm install
cd ..
```

**3. Configuration**
Les fichiers `.env` et `.env.local` sont déjà configurés !
- Backend: `backend/.env` (MySQL, JWT, Email)
- Frontend: `.env.local` (API URL)

**4. Lancer l'application**

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# OU double-cliquez sur start-backend.bat
```

**Terminal 2 - Frontend:**
```bash
npm run dev
# OU double-cliquez sur start-frontend.bat
```

**5. Ouvrir l'application**
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:5000](http://localhost:5000)

📚 **Guide complet:** Voir `INTEGRATION_COMPLETE.md`

## 📁 Structure du Projet

```
src/
├── app/                    # Pages Next.js (App Router)
│   ├── admin/             # Espace administrateur
│   ├── campaigns/         # Gestion des campagnes
│   ├── dashboard/         # Dashboards utilisateurs
│   ├── feed/              # Fil d'actualités
│   ├── login/             # Authentification
│   ├── messages/          # Messagerie
│   ├── profile/           # Profils utilisateurs
│   ├── register/          # Inscription
│   └── settings/          # Paramètres
├── components/            # Composants React
│   ├── layout/           # Layouts (Header, Footer, Sidebar)
│   └── ui/               # Composants UI réutilisables
└── lib/                  # Utilitaires et données
    ├── mock-data.ts      # Données fictives
    ├── types.ts          # Types TypeScript
    └── utils.ts          # Fonctions utilitaires
```

## 👥 Types d'Utilisateurs

### Client
- Publie des campagnes
- Recherche des influenceurs
- Gère ses collaborations
- Accès au dashboard client

### Influenceur
- Crée un profil détaillé
- Reçoit des demandes
- Gère ses tarifs
- Accès au dashboard influenceur

### Admin
- Gère les utilisateurs
- Modère les contenus
- Traite les signalements
- Accès aux statistiques

## 🎨 Pages Principales

### Pages Publiques
- **/** - Page d'accueil avec toutes les sections
- **/login** - Connexion utilisateur
- **/register** - Inscription avec choix du rôle

### Espaces Connectés
- **/dashboard/client** - Dashboard client
- **/dashboard/influencer** - Dashboard influenceur
- **/feed** - Fil des campagnes avec filtres
- **/campaigns/[id]** - Détail d'une campagne
- **/messages** - Messagerie en temps réel
- **/profile/client** - Profil client
- **/profile/influencer** - Profil influenceur
- **/settings** - Paramètres utilisateur

### Espace Admin
- **/admin** - Dashboard administrateur
- **/admin/users** - Gestion des utilisateurs
- **/admin/campaigns** - Gestion des campagnes
- **/admin/reports** - Traitement des signalements

## 🔧 Composants Personnalisés

- **RatingStars** - Système de notation avec étoiles
- **SocialPlatformIcon** - Icônes des réseaux sociaux
- **StatusBadge** - Badges de statut colorés
- **ReportModal** - Modal de signalement
- **DashboardLayout** - Layout pour les espaces connectés

## 📊 Données Fictives

L'application utilise des données fictives complètes pour la démonstration :
- 3 clients exemple (Beauty Brand Co, TechStartup, Fashion House)
- 3 influenceurs exemple avec statistiques réalistes
- Campagnes actives avec budgets et critères
- Messages et conversations
- Avis et évaluations
- Signalements et rapports

## 🎯 Authentification

### ✅ Système d'authentification complet avec backend

L'application utilise maintenant une **vraie authentification avec JWT** :

**Pour tester:**
1. Créez un compte sur `/register`
2. Connectez-vous sur `/login`
3. Vos données sont stockées dans MySQL

**Ou utilisez les comptes de test de la base de données** (si vous avez initialisé la DB avec des données de test)

📚 **Documentation API:** Voir `backend/README.md`

## 🔌 Architecture Technique

### Frontend (Next.js)
- ✅ Pages et composants UI
- ✅ API client (`src/lib/api.ts`)
- ✅ Context d'authentification avec JWT
- ✅ Gestion d'état avec React hooks

### Backend (Node.js/Express)
- ✅ API REST complète
- ✅ Authentification JWT
- ✅ Base de données MySQL
- ✅ Service d'emails
- ✅ Middleware de sécurité

### Intégration
- ✅ Frontend connecté au backend
- ✅ CORS configuré
- ✅ Token management automatique
- ✅ Variables d'environnement

## 🚀 Fonctionnalités Implémentées

### ✅ Backend Connecté
- [x] Authentification avec JWT
- [x] Base de données MySQL
- [x] API REST complète
- [x] Service d'emails
- [x] Gestion des utilisateurs
- [x] Campagnes et collaborations
- [x] Reviews et notifications
- [x] Dashboard admin

### Prochaines Améliorations
- [ ] Upload d'images (Cloudinary/AWS S3)
- [ ] Système de paiement (Stripe)
- [ ] Chat en temps réel (Socket.io)
- [ ] Notifications push
- [ ] Analytics avancées
- [ ] Export de rapports PDF

### Optimisations
- [ ] SEO et métadonnées
- [ ] Performance et caching
- [ ] Tests automatisés
- [ ] CI/CD Pipeline

## 📱 Responsive Design

L'application est entièrement responsive et optimisée pour :
- 📱 Mobile (320px+)
- 📱 Tablette (768px+)
- 💻 Desktop (1024px+)
- 🖥️ Large screens (1440px+)

## 🎨 Design System

- **Couleurs** : Palette moderne avec bleu/violet pour les gradients
- **Typography** : Police système optimisée
- **Spacing** : Système cohérent basé sur Tailwind
- **Components** : shadcn/ui pour la cohérence

## 📄 Licence

Ce projet est un prototype de démonstration. Tous droits réservés.

## 🤝 Contribution

Ce projet est actuellement en développement. Pour contribuer :
1. Fork le projet
2. Créer une branche feature
3. Commit les changements
4. Push vers la branche
5. Ouvrir une Pull Request

---

**InfluMarket** - Connectez votre marque aux bons influenceurs 🚀
