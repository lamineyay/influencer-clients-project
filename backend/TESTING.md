# 🧪 Configuration des Tests - Backend InfluMarket

## ✅ Installation Réussie

Les tests unitaires ont été configurés avec succès pour le backend de la plateforme InfluMarket.

### Technologies Installées

- ✅ **Jest** v29 - Framework de test JavaScript
- ✅ **Supertest** - Tests HTTP pour Express
- ✅ **@types/jest** - Définitions TypeScript pour Jest

## 📊 Résultats des Tests

```
Test Suites: 1 passed, 1 total
Tests:       17 passed, 17 total
Snapshots:   0 total
```

### Couverture de Code

| Fichier | Statements | Branches | Functions | Lines |
|---------|-----------|----------|-----------|-------|
| **auth.routes.js** | 48.41% | 52.77% | 27.27% | 49.59% |
| **auth.middleware.js** | 53.48% | 37.5% | 50% | 53.48% |
| **email.service.js** | 51.16% | 18.36% | 23.07% | 51.16% |

## 🚀 Commandes de Test

### Exécuter tous les tests
```bash
npm test
```

### Mode watch (redémarre à chaque modification)
```bash
npm run test:watch
```

### Générer le rapport de couverture
```bash
npm run test:coverage
```

Le rapport de couverture sera généré dans `coverage/lcov-report/index.html`

## 📝 Tests Implémentés

### ✅ Routes d'Authentification (`/api/auth`)

#### **POST /api/auth/register**
- ✅ Inscription réussie avec données valides
- ✅ Rejet avec email existant
- ✅ Rejet avec email invalide
- ✅ Rejet avec mot de passe trop court (< 8 caractères)
- ✅ Rejet avec rôle invalide
- ✅ Rejet sans champs requis

#### **POST /api/auth/login**
- ✅ Connexion réussie avec identifiants valides
- ✅ Rejet avec email inexistant
- ✅ Rejet avec mot de passe incorrect
- ✅ Rejet pour compte inactif
- ✅ Rejet avec email invalide
- ✅ Rejet sans mot de passe

#### **GET /api/auth/me**
- ✅ Récupération utilisateur avec token JWT valide
- ✅ Rejet sans token d'authentification
- ✅ Rejet avec token invalide
- ✅ Rejet avec token expiré

#### **GET /api/health**
- ✅ Vérification du statut de santé de l'API

## 🔧 Configuration

### Fichiers de Configuration

- **`jest.config.js`** - Configuration principale de Jest
- **`tests/setup.js`** - Setup global des tests (variables d'env, timeout)
- **`tests/auth.test.js`** - Tests des routes d'authentification

### Mocks Configurés

Les tests utilisent des mocks pour isoler le code testé :

1. **Base de données** - `pool.query()` est mocké pour simuler MySQL
2. **Nodemailer** - Service d'email entièrement mocké
3. **Variables d'environnement** - Configuration de test spécifique

## 📁 Structure des Tests

```
backend/
├── jest.config.js          # Configuration Jest
├── tests/
│   ├── README.md          # Documentation détaillée
│   ├── setup.js           # Configuration globale
│   └── auth.test.js       # Tests d'authentification
└── coverage/              # Rapport de couverture (généré)
    └── lcov-report/
        └── index.html     # Rapport HTML
```

## 🎯 Exemple de Test

```javascript
it('devrait se connecter avec succès avec des identifiants valides', async () => {
  // Arrange - Préparer les données de test
  const hashedPassword = await bcrypt.hash('Password123!', 10);
  const mockUser = {
    id: 1,
    email: 'user@example.com',
    password: hashedPassword,
    role: 'influencer',
    is_active: 1
  };
  pool.query.mockResolvedValueOnce([[mockUser]]);
  
  // Act - Exécuter l'action à tester
  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'user@example.com', password: 'Password123!' })
    .expect(200);
  
  // Assert - Vérifier les résultats
  expect(response.body.success).toBe(true);
  expect(response.body.data.token).toBeDefined();
});
```

## 🔍 Debugging

### Voir les logs détaillés
```bash
npm test -- --verbose
```

### Exécuter un seul fichier de test
```bash
npm test -- auth.test.js
```

### Exécuter avec débogage
```bash
node --inspect-brk node_modules/.bin/jest --runInBand
```

## 📈 Prochaines Étapes

Pour améliorer la couverture de test :

1. ✅ Tests d'authentification (complétés)
2. ⬜ Tests des routes campaigns
3. ⬜ Tests des routes collaborations
4. ⬜ Tests des routes users
5. ⬜ Tests des routes reviews
6. ⬜ Tests des routes notifications
7. ⬜ Tests d'intégration (avec DB réelle)

## 💡 Bonnes Pratiques

- ✅ Isolation des tests (mocks)
- ✅ Pattern AAA (Arrange, Act, Assert)
- ✅ Noms de tests descriptifs
- ✅ Nettoyage entre les tests (`beforeEach`)
- ✅ Validation complète des erreurs
- ✅ Tests des cas limites

## 📚 Ressources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

---

**Fait avec ❤️ pour InfluMarket** 🚀
