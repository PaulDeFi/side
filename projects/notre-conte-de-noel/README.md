# Notre Conte de Noël

Contes de Noël animés, personnalisés. Site : **contedenoel.fr**.

## Hypothèse

Des adultes 28–60 ans paient 40–60 € TTC pour un film de 1 min 30 à 3 min, livré le 24 décembre, à partir de photos et de souvenirs. Canal : pubs Meta France dès le 14 décembre 2026 (cible interne : 12 décembre si le site est en ligne).

## Décisions

- Marque : **Notre Conte de Noël** (distincte de « Notre Film de Noël »).
- Prix TTC : 39,90 € (1:30) · 49,90 € (2:00) · 59,90 € (3:00, pré-sélectionné). Chanson 19,90 € · livre PDF 12,90 € · lettre 7,90 € · personne en plus 3,90 € · express 9,90 €.
- Pas de faux avis, pas de compteur, pas de prix barré (Omnibus).
- Aperçu = affiche SVG personnalisée (0 € sans clés IA). Pas de livre ni de film avant paiement.
- Clôture standard : **21 décembre 23 h 59**. Express 3 h : **22 et 23 décembre**, selon la capacité. Livraison garantie **avant le 24 décembre à 12 h**. Scénario à valider sous **24 h**, 1 retouche gratuite. Photos effacées **30 jours après la livraison**.

## Lancer en local

```bash
cd projects/notre-conte-de-noel
cp .env.example .env.local
npm install
npm test
npm run dev
```

Sans `STRIPE_SECRET_KEY`, le checkout **simule** un paiement **seulement hors production** (`NODE_ENV !== "production"`) et envoie vers `/merci`. En production sans clé : **503**. Sans `RESEND_API_KEY`, l'envoi passe par SMTP (`INSTATECH_SMTP_PASSWORD` / `SMTP_PASS`, défauts OVH). Sans les deux, dry-run dans les logs. Sans Supabase, les commandes sont dans `.data/orders.json`. Le hero de la home est une image fixe (`public/stills/hero-living-room.jpg`) tant qu'un nouveau film de démo n'est pas validé.

## Ce que Paul doit faire ce soir pour aller en ligne sur contedenoel.fr

Ne pas merger à l'aveugle : relire les pages légales (médiateur encore à `[À COMPLÉTER]` dans `lib/legal.ts`), puis :

1. **Vercel Pro** (Hobby = usage non commercial). Projet actuel : `paullaulans-projects/side`.
2. **Root Directory** → `projects/notre-conte-de-noel` (à la place de `projects/geo-instatech`). Ne pas changer ça depuis l'agent.
3. **Domaine** `www.contedenoel.fr` (OVH). Ancien : `www.instatech.fr`.
4. **Variables d'environnement** (Production + Preview), d'après `.env.example` :

| Variable | Où la prendre | Obligatoire ce soir |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.contedenoel.fr` | oui |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `paul@contedenoel.fr` (footer, pages, mails) | oui |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys, **live** pour encaisser, **test** pour une répétition | oui |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | idem | oui |
| `STRIPE_WEBHOOK_SECRET` | Endpoint `https://www.contedenoel.fr/api/stripe-webhook`, event `checkout.session.completed` | oui |
| `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` | Projet Supabase **région UE**, coller `sql/schema.sql` | oui |
| `RESEND_API_KEY` | Resend, domaine `contedenoel.fr`, from `paul@contedenoel.fr` | non si SMTP OVH est là |
| `INSTATECH_SMTP_PASSWORD` (ou `SMTP_PASS`) | mot de passe de `paul@contedenoel.fr` ; host/user par défaut OVH Zimbra | oui, l'un des deux transporteurs |
| `EMAIL_FROM` / `EMAIL_REPLY_TO` | `paul@contedenoel.fr` | oui |
| `ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET` | mot de passe long, secret aléatoire | oui |
| `NEXT_PUBLIC_META_PIXEL_ID` + `META_CAPI_TOKEN` | Events Manager, CAPI | oui pour les pubs |
| `FAL_KEY`, `ELEVENLABS_API_KEY`, `ANTHROPIC_API_KEY` | pipeline film | non pour ouvrir le tunnel ; oui avant de livrer un vrai film |

5. GitHub → Settings → Variables : `SITE_URL=https://www.contedenoel.fr` pour activer le smoke horaire (désactivé tant que la variable est vide).
6. Stripe : KYC, TVA/micro-entreprise, moyen de paiement FR, **mode live** seulement après un paiement test 0,50 € remboursé.
7. Meta : Pixel + CAPI, événement Purchase, domaine vérifié, créas dans `ads/`.
8. Relire CGV / mentions / confidentialité (médiateur encore à compléter dans `lib/legal.ts`).
9. `/admin` : mot de passe. QA humaine obligatoire avant « Livrer ».

## Coût IA par aperçu (avant paiement)

Une image 3:4 (Gemini 3 Pro Image / Nano Banana Pro) : **≈ 0,15 USD** par image, hors overlay titre (sharp, 0 $). Un couple = 2 portraits + 1 affiche ≈ 0,45 USD, au-dessus du budget `MAX_PREVIEW_COST_USD=0,25` (le coupe-circuit ne compare qu'une image à la fois, donc il ne coupe pas trop tôt). Plafond **3 aperçus IA / IP / jour** (`PREVIEW_AI_MAX_PER_IP`). Sans `GEMINI_API_KEY` ni `FAL_KEY`, l'affiche reste le template SVG (0 $). En CI : `PREVIEW_IMAGE_PROVIDER=mock` (aucun appel payant). Modèles : `GEMINI_IMAGE_MODEL` (défaut `gemini-3-pro-image-preview`), `IMAGE_MODEL` (défaut `fal-ai/nano-banana-pro/edit`).

## Coût IA par film (ordre de grandeur, models.md 11/12)

1:30 ≈ 14–16 € · 2:00 ≈ 18 € · 3:00 ≈ 26 € (HappyWan 720p 0,10 $/s, 1,5 essai). Marge avant pub ≈ 18 € sur 39,90 € TTC. CPA max ≈ 25 €. ROAS seuil ≈ 2,2.

## Scripts

- `npm test` — unitaires
- `npm run test:e2e` — Playwright mobile (SE, 14, Pixel) + Lighthouse accueil. Sans `STRIPE_SECRET_KEY`, le checkout est mocké.
- `npm run test:e2e:smoke` — smoke contre `SITE_URL` (pas de paiement). Le workflow horaire ne part que si la variable GitHub `SITE_URL` est définie.
- `npm run typecheck` / `npm run lint` / `npm run build`
- `npm run fulfill` — squelette pipeline (`list` / `scenario <id>` / `render <id>`)
