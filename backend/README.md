# Backend API - Influencer Platform

Backend Node.js/Express pour la plateforme de mise en relation influenceurs-marques.

## Installation

```bash
cd backend
npm install
```

## Configuration

1. Copiez le fichier `.env.example` vers `.env`
2. Configurez vos variables d'environnement :

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=influencer_platform

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# Email (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=your_email@gmail.com

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Base de données

### Initialiser la base de données

```bash
npm run init-db
```

Cette commande va créer toutes les tables nécessaires.

### Schéma SQL

Le schéma complet est disponible dans `database/schema.sql`

## Démarrage

```bash
# Développement
npm run dev

# Production
npm start
```

## Routes API

### Authentification

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| GET | `/api/auth/me` | Profil utilisateur |
| POST | `/api/auth/forgot-password` | Mot de passe oublié |
| POST | `/api/auth/reset-password` | Réinitialiser mot de passe |

### Utilisateurs

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/users/influencers` | Liste des influenceurs |
| GET | `/api/users/influencers/:id` | Détails influenceur |
| GET | `/api/users/clients` | Liste des clients |
| PUT | `/api/users/profile` | Mettre à jour profil |

### Campagnes

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/campaigns` | Liste des campagnes |
| GET | `/api/campaigns/my` | Mes campagnes |
| GET | `/api/campaigns/:id` | Détails campagne |
| POST | `/api/campaigns` | Créer campagne |
| PUT | `/api/campaigns/:id` | Modifier campagne |
| DELETE | `/api/campaigns/:id` | Supprimer campagne |

### Collaborations

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/collaborations` | Mes collaborations |
| GET | `/api/collaborations/:id` | Détails collaboration |
| POST | `/api/collaborations/apply` | Postuler (influenceur) |
| POST | `/api/collaborations/offer` | Envoyer offre (client) |
| PUT | `/api/collaborations/:id/status` | Modifier statut |

### Avis

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/reviews` | Avis d'un utilisateur |
| GET | `/api/reviews/my` | Mes avis reçus |
| POST | `/api/reviews` | Créer un avis |
| DELETE | `/api/reviews/:id` | Supprimer un avis |

### Notifications

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/notifications` | Mes notifications |
| GET | `/api/notifications/unread-count` | Nombre non lues |
| PUT | `/api/notifications/:id/read` | Marquer comme lue |
| PUT | `/api/notifications/read-all` | Tout marquer comme lu |
| DELETE | `/api/notifications/:id` | Supprimer notification |

### Signalements

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/reports` | Liste (admin) |
| GET | `/api/reports/my` | Mes signalements |
| POST | `/api/reports` | Créer signalement |
| PUT | `/api/reports/:id/status` | Modifier statut (admin) |

### Statistiques

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/stats/client` | Stats client |
| GET | `/api/stats/influencer` | Stats influenceur |
| GET | `/api/stats/influencer/earnings` | Détails revenus |
| GET | `/api/stats/platform` | Stats plateforme |

### Administration

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/admin/dashboard` | Dashboard admin |
| GET | `/api/admin/users` | Liste utilisateurs |
| GET | `/api/admin/users/:id` | Détails utilisateur |
| PUT | `/api/admin/users/:id` | Modifier utilisateur |
| DELETE | `/api/admin/users/:id` | Supprimer utilisateur |
| GET | `/api/admin/campaigns` | Liste campagnes |
| GET | `/api/admin/analytics` | Analytics plateforme |

## Emails

Le système envoie automatiquement des emails pour :
- Confirmation d'inscription
- Nouvelle offre de collaboration
- Nouvelle candidature reçue
- Mise à jour de statut de collaboration
- Réinitialisation de mot de passe

## Structure du projet

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js      # Configuration MySQL
│   │   └── init-db.js       # Script d'initialisation
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── campaign.routes.js
│   │   ├── collaboration.routes.js
│   │   ├── review.routes.js
│   │   ├── report.routes.js
│   │   ├── notification.routes.js
│   │   ├── stats.routes.js
│   │   └── admin.routes.js
│   ├── services/
│   │   └── email.service.js
│   └── index.js             # Point d'entrée
├── database/
│   └── schema.sql           # Schéma SQL
├── .env.example
├── package.json
└── README.md
```
