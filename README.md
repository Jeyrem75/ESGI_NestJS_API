# MangaTracker API

API REST de suivi de mangas et animes développée avec NestJS, Prisma et PostgreSQL.

## Stack technique

- **NestJS** — framework Node.js TypeScript
- **Prisma** — ORM avec PostgreSQL
- **JWT + Passport** — authentification stateless
- **bcrypt** — hash des mots de passe
- **Mailer + Mailpit** — envoi d'emails en local
- **Swagger** — documentation auto-générée
- **Helmet** — sécurité des headers HTTP
- **Docker** — PostgreSQL + Mailpit en containers

## Prérequis

- Node.js
- Docker

## Installation

```bash
# Installer les dépendances
npm install

# Lancer PostgreSQL et Mailpit
docker compose up -d

# Appliquer les migrations
npx prisma migrate deploy

# Générer le client Prisma
npx prisma generate

# Créer le compte admin
npx prisma db seed

# Lancer le serveur
npm run start:dev
```

## Variables d'environnement

Créer un fichier `.env` à la racine :

```env
DATABASE_URL="postgresql://manga:manga@localhost:5432/manga_tracker"
JWT_SECRET="super_secret_jwt_key"
```

## Documentation

- **Swagger** : http://localhost:3000/api
- **Mailpit** : http://localhost:8025

## Endpoints

### Auth

| Méthode | Route | Description | Auth |
|---|---|---|---|
| POST | `/auth/register` | Inscription | Public |
| POST | `/auth/verify-email` | Vérification email | Public |
| POST | `/auth/login` | Connexion (envoie le code 2FA) | Public |
| POST | `/auth/verify-2fa` | Validation 2FA → retourne le JWT | Public |

### Manga

| Méthode | Route | Description | Auth |
|---|---|---|---|
| GET | `/manga/top` | Top 10 mangas les plus suivis | Public |
| GET | `/manga` | Liste des mangas de l'utilisateur | JWT |
| GET | `/manga/:id` | Détail d'un manga | JWT |
| POST | `/manga` | Créer un manga | JWT |
| PUT | `/manga/:id` | Modifier un manga | JWT |
| DELETE | `/manga/:id` | Supprimer un manga | JWT |

### Users (Admin uniquement)

| Méthode | Route | Description | Auth |
|---|---|---|---|
| GET | `/users` | Liste tous les utilisateurs | JWT + ADMIN |
| GET | `/users/:id/manga` | Mangas d'un utilisateur | JWT + ADMIN |

## Flux d'authentification

1. `POST /auth/register` → reçois un email avec un token de vérification
2. `POST /auth/verify-email` avec le token reçu
3. `POST /auth/login` → reçois un code 2FA par email (valable 10 min)
4. `POST /auth/verify-2fa` avec le code → reçois le JWT
5. Utiliser le JWT en Bearer token dans les requêtes protégées

## Compte admin (seed)

```
Email    : admin@manga-tracker.com
Password : admin123
```

## Modèle de données

### User
- `email` — unique
- `password` — hashé avec bcrypt
- `role` — USER ou ADMIN
- `isVerified` — email vérifié
- `emailToken` — token de vérification (usage unique)
- `twoFACode` / `twoFAExpires` — code 2FA avec expiration (usage unique)

### Manga
- `title` — normalisé en Title Case automatiquement
- `type` — MANGA ou ANIME
- `status` — ONGOING, COMPLETED ou DROPPED
- `score` — note de 1 à 10 (optionnel)
- `progressCount` — nombre de chapitres lus (manga) ou épisodes vus (anime)
- `userId` — propriétaire du manga
