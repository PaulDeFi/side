# Brief — Notre Conte de Noël

But : Remplacer l'offre GEO abandonnée sur instatech.fr par un site français qui vend des contes de Noël animés, personnalisés à partir des photos et de l'histoire du client. Paiements ouverts le 14 décembre 2026, clôture standard le 21 décembre, livraison le 24.

Contexte : Owner Paul Laulan (GitHub PaulDeFi). Recherche dans les uploads (funnel, models, ads, plan) du 11/12/2026. Concurrent déjà en France : notrefilmdenoel.fr (Joshua / Connect Minds). Pile actuelle : Next.js 16 sur Vercel, projet `projects/geo-instatech`. Domaine instatech.fr conservé pour l'instant. Pas de dépense, pas de comptes externes, pas de déploiement : une PR contre main.

Fini :
- Projet `projects/notre-conte-de-noel/` (marque retenue : Notre Conte de Noël)
- Landing, pages destinataires, FAQ, questionnaire, aperçu, offre Stripe test, admin, pipeline, pages légales, dossier ads, README checklist
- GEO marqué tué dans pipeline/learnings, dossier conservé
- Build et tests locaux, captures mobiles dans la PR

Éviter :
- Copier les textes, visuels, avis ou compteurs du concurrent
- Faux prix barrés (Omnibus), faux avis, nombres de films inventés
- Générations IA payantes avant e-mail, ou sans clés (placeholders)
- Déployer, merger, créer des comptes, dépenser

Vérifier : `npm test` et `npm run build` dans le dossier du projet ; parcours mobile (landing → créer → aperçu → offre) ; admin protégé ; pipeline refuse la livraison sans QA humaine.
