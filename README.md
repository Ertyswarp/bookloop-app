# BookLoop — Frontend

Application web frontend de **BookLoop**, une plateforme permettant aux utilisateurs de partager, prêter et emprunter des livres entre particuliers.

Ce projet est développé dans le cadre du module **Software Engineering — ESILV**.

Le frontend est développé avec **React, TypeScript et Vite**. Il communique avec une API REST Node.js/Express disponible dans un dépôt séparé.

## 1. Technologies utilisées

| Technologie | Utilité |
|---|---|
| React | Construction de l'interface utilisateur |
| TypeScript | Typage et maintenance du code |
| Vite | Serveur de développement et compilation |
| React Router | Gestion de la navigation |
| ESLint | Analyse statique et qualité du code |
| CSS | Mise en forme responsive |
| Fetch API | Communication HTTP avec le backend |

Le frontend est une application web responsive destinée aux ordinateurs et aux appareils mobiles.

## 2. Prérequis

Avant l'installation, disposer des outils suivants :

- **Node.js 24** et npm
- **Git**
- **Visual Studio Code** (recommandé)
- Un navigateur récent

Vérifier les versions :

```bash
node -v
npm -v
git --version
```

**Note Windows PowerShell :** si `npm` est bloqué par la politique d'exécution des scripts, utiliser `npm.cmd` à la place. Par exemple, `npm.cmd run dev`.

## 3. Installation du frontend

### 3.1 Cloner le dépôt

```bash
git clone https://github.com/Ertyswarp/bookloop-app.git
cd bookloop-app
```

### 3.2 Installer les dépendances

```bash
npm ci
```

Cette commande installe les dépendances enregistrées dans `package-lock.json`.

Il n'est pas nécessaire d'installer React, Vite ou React Router séparément.

### 3.3 Configurer les variables d'environnement

Créer un fichier `.env.local` à la racine du projet :

```dotenv
VITE_API_URL=http://localhost:3000
```

Cette variable indique l'adresse du backend BookLoop.

**Important :** les variables commençant par `VITE_` sont accessibles depuis le navigateur. Ne jamais y placer de mots de passe, de clés privées ou de secrets JWT.

Le fichier `.env.local` est destiné à la configuration locale et ne doit pas être commité.

## 4. Démarrer le frontend

Exécuter :

```bash
npm run dev
```

Vite affiche normalement une adresse similaire à :

```text
http://localhost:5173/
```

Ouvrir cette adresse dans le navigateur.

Le serveur Vite recharge automatiquement l'interface après la modification des fichiers.

Pour arrêter le serveur, utiliser `Ctrl + C` dans le terminal.

## 5. Connecter le frontend au backend

Le frontend utilise l'API REST disponible dans le dépôt :

https://github.com/Ertyswarp/bookloop-api

Pour tester les fonctionnalités nécessitant le backend, celui-ci doit également être démarré.

### Méthode recommandée pour le développement

Dans un premier terminal, depuis le dépôt backend :

```bash
docker compose up -d db
npm run dev
```

Dans un deuxième terminal, depuis le dépôt frontend :

```bash
npm run dev
```

Le frontend est alors accessible sur `http://localhost:5173` et l'API sur `http://localhost:3000`.

**Attention :** si le conteneur Docker de l'API utilise déjà le port 3000, il faut l'arrêter avant de lancer Express localement :

```bash
docker compose stop api
```

Il est également possible de laisser l'API fonctionner entièrement dans Docker :

```bash
docker compose up -d --build
```

Dans ce cas, il n'est pas nécessaire de lancer `npm run dev` dans le dépôt backend.

Sur une installation neuve, il faut configurer les variables d'environnement et appliquer les migrations PostgreSQL selon les instructions du README backend.

### Vérifier la connexion

Le backend expose notamment :

```text
GET http://localhost:3000/api/health
GET http://localhost:3000/api/health/db
```

Une réponse réussie du premier endpoint est :

```json
{
  "status": "ok",
  "service": "bookloop-api"
}
```

La communication HTTP est centralisée dans :

```text
src/services/api.ts
```

Si une requête échoue, vérifier que le backend est démarré, que `VITE_API_URL` est correcte et que CORS autorise l'origine du frontend.

Après une modification de `.env.local`, redémarrer Vite.

## 6. Structure du projet

```text
bookloop-app/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── hooks/
│   ├── layouts/
│   │   └── MainLayout.tsx
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   └── BooksPage.tsx
│   ├── routes/
│   │   └── AppRoutes.tsx
│   ├── services/
│   │   ├── api.ts
│   │   └── auth.ts
│   ├── types/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── .env.local
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

Certains fichiers et dossiers sont amenés à évoluer pendant le développement.

### Rôle des dossiers

| Dossier | Responsabilité |
|---|---|
| `components/` | Composants React réutilisables |
| `pages/` | Pages de l'application |
| `layouts/` | Structure commune, navigation et footer |
| `routes/` | Configuration des routes React Router |
| `services/` | Appels HTTP vers l'API REST |
| `hooks/` | Hooks React personnalisés |
| `types/` | Types et interfaces TypeScript |
| `assets/` | Images et ressources utilisées par React |

## 7. Pages de l'application

Les routes frontend prévues ou initialisées sont :

| URL | Description |
|---|---|
| `/` | Accueil |
| `/login` | Connexion |
| `/register` | Inscription |
| `/books` | Catalogue de livres |

Les pages existent initialement sous forme de structures simples. Leur développement fonctionnel et graphique se poursuit progressivement.

Les pages de profil, les détails des livres, les demandes de prêt et les fonctions d'administration seront ajoutés lors des prochains développements.

## 8. Communication avec l'API REST

Les appels HTTP doivent être regroupés dans le dossier `src/services/`, plutôt que dispersés dans les composants React.

Exemple d'utilisation du client HTTP :

```typescript
import { apiRequest } from "../services/api";

type HealthResponse = {
  status: string;
  service: string;
};

const result = await apiRequest<HealthResponse>("/api/health");
```

Pour chaque nouveau module, il est recommandé de créer un service dédié :

```text
services/
├── api.ts
├── auth.ts
├── books.ts
├── loans.ts
└── reviews.ts
```

Les services non encore implémentés seront créés progressivement.

Le frontend ne communique jamais directement avec PostgreSQL. Toutes les opérations sur les données passent par le backend Express.

## 9. Ajouter une nouvelle fonctionnalité

Pour une nouvelle fonctionnalité nécessitant une page React et des appels API, suivre ce workflow :

1. Lire le ticket Jira et ses critères d'acceptation.
2. Vérifier les endpoints disponibles dans le backend.
3. Définir les types TypeScript nécessaires dans `src/types/`.
4. Créer les fonctions HTTP dans `src/services/`.
5. Créer les composants réutilisables dans `src/components/`.
6. Développer la page dans `src/pages/`.
7. Enregistrer la route dans `src/routes/AppRoutes.tsx`.
8. Ajouter un lien dans `MainLayout.tsx` si nécessaire.
9. Tester le fonctionnement, les erreurs et l'affichage responsive.
10. Exécuter les vérifications avant la Pull Request.

Par exemple, une fonctionnalité d'ajout de livre pourrait nécessiter :

```text
src/pages/AddBookPage.tsx
src/components/BookForm.tsx
src/services/books.ts
src/types/book.ts
```

Ainsi qu'une modification de `src/routes/AppRoutes.tsx`.

Les nouvelles fonctionnalités doivent respecter les conventions TypeScript, l'architecture modulaire et les exigences définies dans les documents SRS et SDD du projet.

## 10. Vérifier la qualité du code

### Compilation

```bash
npm run build
```

Cette commande exécute la vérification TypeScript et construit les fichiers de production dans `dist/`.

### Analyse ESLint

```bash
npm run lint
```

Cette commande détecte certaines erreurs et les problèmes de qualité du code.

Avant une Pull Request, les deux commandes doivent réussir.

Les tests automatisés frontend seront ajoutés progressivement avec les fonctionnalités. Les scénarios importants doivent également être vérifiés manuellement dans le navigateur.

## 11. Workflow GitHub pour l'équipe

Le dépôt principal est :

https://github.com/Ertyswarp/bookloop-app

### Récupérer les dernières modifications

```bash
git switch main
git pull origin main
```

### Créer une branche pour un ticket Jira

```bash
git switch -c feature/nom-fonctionnalite
```

Par exemple :

```bash
git switch -c feature/login-page
```

### Développer et vérifier

```bash
npm run build
npm run lint
git status
```

### Enregistrer les modifications

```bash
git add .
git diff --cached --check
git commit -m "feat: implement login page"
git push -u origin feature/login-page
```

Créer ensuite une **Pull Request vers `main`** sur GitHub.

La Pull Request doit expliquer les modifications, préciser le ticket Jira associé et mentionner les vérifications effectuées.

Éviter les pushes directs sur `main` lors du développement collaboratif.

### Récupérer les nouvelles dépendances

Après un `git pull`, si `package.json` ou `package-lock.json` a changé, réinstaller les dépendances :

```bash
npm ci
```

## 12. Problèmes fréquents

| Problème | Solution |
|---|---|
| `npm` bloqué dans PowerShell | Utiliser `npm.cmd` |
| Port 5173 occupé | Arrêter l'ancien serveur ou utiliser le port indiqué par Vite |
| Erreur d'import TypeScript | Vérifier le chemin et l'export du composant |
| API inaccessible | Vérifier le backend et `.env.local` |
| Erreur CORS | Vérifier les origines autorisées côté Express |
| Dépendance manquante | Exécuter `npm ci` |
| Modifications d'environnement non appliquées | Redémarrer Vite |

## 13. État actuel du frontend

### Initialisation technique réalisée

- Projet React + TypeScript avec Vite
- Configuration ESLint
- Installation de React Router
- Structure modulaire du projet
- Layout et navigation de base
- Pages principales initialisées
- Configuration des appels vers Express
- Première vérification réussie de communication frontend/backend

### Développement fonctionnel

- Formulaire d'inscription : en cours de développement et de validation
- Connexion JWT : à développer
- Gestion de session et routes protégées : à développer
- Catalogue et gestion des livres : à développer
- Gestion des emprunts : à développer
- Profils, évaluations et modération : à développer
- Tests frontend et conteneurisation finale : à préparer

Le frontend est **prêt pour le développement collaboratif**, mais l'application BookLoop n'est pas encore complète.

---

**BookLoop — ESILV Software Engineering**

Backend : https://github.com/Ertyswarp/bookloop-api

Frontend : https://github.com/Ertyswarp/bookloop-app