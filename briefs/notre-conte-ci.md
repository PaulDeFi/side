But : CI verte sur la PR #5, sans merger ni déployer, pour que Paul puisse merger après review.
Contexte : Cadrage 24 h / 21–23–24 décembre déjà dans `lib/brand.ts` et les CGV. E2E local 6/6. Pas de workflow GitHub encore.
Fini : `.github/workflows/ci.yml` (PR + push main) et `smoke-prod.yml` (horaire + manuel, skip si `SITE_URL` absent).
Éviter : secrets réels, paiement Stripe live, changer Vercel, merger.
Vérifier : `npm test && npm run lint && npm run typecheck && npm run build && npm run test:e2e` sans clés Stripe.
