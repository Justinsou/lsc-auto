# LSC Auto — site web

Next.js 16 · Tailwind v4 · Framer Motion · Lenis · Stripe Checkout. Bilingue FR / EN (`/fr`, `/en`).

## Démarrer

```bash
npm install
cp .env.example .env.local   # facultatif : sans clé Stripe, le site tourne en mode démo
npm run dev                  # http://localhost:3000
```

## Démo en ligne (GitHub Pages)

Version de démonstration statique : https://justinsou.github.io/lsc-auto/

```bash
npm run deploy:pages   # construit l'export statique (out/) et le publie sur la branche gh-pages
```

GitHub Pages ne sert que des fichiers : pas de routes API, donc **la réservation y tourne en mode démo**
(calendrier et parcours complets, aucun paiement, rien n'est enregistré). Pour la vraie version avec dépôt Stripe,
héberger le projet sur un serveur Node ou Vercel (`npm run build` + variables `.env`).

## Réservation et dépôt obligatoire

- Agenda : `/fr/reserver` (service → date/heure → infos → dépôt). Présélection : `?service=inspection|carrosserie|freins`.
- Le créneau est retenu 30 min pendant le paiement, confirmé au paiement, libéré si annulé ou expiré.
- **Mode démo** (aucune `STRIPE_SECRET_KEY`) : la réservation est confirmée sans paiement, avec un avis « mode démo ».
- **Stripe** : mettre `STRIPE_SECRET_KEY` (clé test `sk_test_…` pour essayer, carte `4242 4242 4242 4242`), puis le webhook :
  ```bash
  stripe listen --forward-to localhost:3000/api/stripe/webhook   # copie le whsec_… dans STRIPE_WEBHOOK_SECRET
  ```
  La page de confirmation vérifie aussi le paiement directement chez Stripe, au cas où le webhook arrive en retard.
- Stockage : `data/bookings.json` (local / serveur Node). Pour Vercel ou un autre hébergement serverless, remplacer `lib/bookings.ts` par une vraie base (Supabase, Postgres…) — même interface.

## À confirmer avant la mise en ligne

| Quoi | Où |
|---|---|
| Prix (inspection 149 $, freins 129 $), dépôts (40 $ / 100 $ / 60 $), durées | `lib/services.ts` |
| Heures d'ouverture, délai de réservation | `lib/site.ts` (+ textes `footer.hoursLines` dans `messages/*.ts`) |
| Adresse (quartier), courriel, téléphone | `lib/site.ts` |
| Textes (rapport le jour même, aucune commission, politique d'annulation 24 h…) | `messages/fr.ts`, `messages/en.ts` |
| Photos provisoires (Unsplash + Wikimedia Commons, crédits en pied de page) | `lib/photos.ts` |
| Avant / après (photos réelles du garage, découpées en deux moitiés) | `public/images/avant-apres/`, `lib/before-after.ts` |

## Logo

`npm run logo` régénère le monogramme LSC (L, S, C en diagonale, entrelacés) depuis `scripts/build-monogram.mjs` :
`public/brand/*.svg`, `app/icon.png`, `app/apple-icon.png` et `components/brand/monogram-data.ts` (version animée).
