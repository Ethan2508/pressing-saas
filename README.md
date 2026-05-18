# Pressing Manager

MVP SaaS de gestion de commandes pour pressings et retoucheurs.

## Stack

- **Next.js 14** (App Router) — framework React
- **Supabase** — base de données PostgreSQL hébergée
- **Twilio** — SMS automatiques
- **Tailwind CSS** — UI responsive
- **Vercel** — déploiement

## Fonctionnalités

- ✅ Création de commande (téléphone + articles + note interne + date prévue)
- ✅ Code 4 chiffres (derniers chiffres du tél) affiché à la confirmation
- ✅ Recherche par numéro de tél ou code 4 chiffres
- ✅ Statuts : **En cours** → **Prêt** → **Récupéré**
- ✅ SMS automatique Twilio à la création et quand la commande passe à "Prêt"
- ✅ Interface responsive (tablette comptoir)

---

## Installation locale

```bash
# 1. Cloner
git clone <repo> && cd pressing

# 2. Dépendances
npm install

# 3. Variables d'environnement
cp .env.local.example .env.local
# → remplir les valeurs (voir ci-dessous)

# 4. Lancer
npm run dev
```

---

## Configuration

### Variables d'environnement (`.env.local`)

| Variable | Où trouver |
|---|---|
| `SUPABASE_URL` | Supabase > Settings > API > Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase > Settings > API > service_role |
| `TWILIO_ACCOUNT_SID` | console.twilio.com > Account Info |
| `TWILIO_AUTH_TOKEN` | console.twilio.com > Account Info |
| `TWILIO_PHONE_NUMBER` | Twilio > Phone Numbers (format E.164 : `+33...`) |

> ⚠️ La `SERVICE_ROLE_KEY` n'est utilisée que côté serveur (routes API). Elle n'est jamais exposée au client.

### Base de données Supabase

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Aller dans **SQL Editor → New query**
3. Coller le contenu de [`supabase/schema.sql`](supabase/schema.sql) et cliquer **Run**

### Twilio SMS

- Activer un numéro Twilio (trial gratuit suffisant pour tester)
- Le numéro doit être au format E.164 (`+33612345678`)
- Si le compte est en mode trial, les SMS ne partent que vers des numéros vérifiés

---

## Déploiement Vercel

```bash
# Push sur GitHub, puis dans Vercel :
# 1. "New Project" → importer le repo
# 2. Settings > Environment Variables → ajouter les 5 variables
# 3. Deploy
```

---

## Structure du projet

```
pressing/
├── app/
│   ├── globals.css
│   ├── layout.tsx          # Navbar + layout global
│   ├── page.tsx            # Dashboard (liste + recherche + stats)
│   ├── orders/
│   │   ├── new/
│   │   │   └── page.tsx    # Formulaire nouvelle commande
│   │   └── [id]/
│   │       └── page.tsx    # Détail + changement de statut
│   └── api/
│       └── orders/
│           ├── route.ts        # GET (liste/recherche) + POST (créer)
│           └── [id]/
│               └── route.ts    # GET (détail) + PATCH (statut)
├── components/
│   ├── StatusBadge.tsx     # Badge coloré selon le statut
│   └── OrderCard.tsx       # Carte commande avec action rapide
├── lib/
│   ├── types.ts            # Types TypeScript
│   ├── supabase.ts         # Client Supabase (service role)
│   └── twilio.ts           # Envoi SMS + templates
└── supabase/
    └── schema.sql          # Schéma PostgreSQL
```
