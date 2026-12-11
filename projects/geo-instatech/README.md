# GEO instatech

## Ce que c'est

Aider les entreprises à être citées dans les réponses des moteurs d'IA (ChatGPT, Gemini, Claude, Google). Le site est instatech.fr, avec un checker gratuit sur `/check` et des pages d'audit par entreprise.

- `app/`, `components/`, `lib/` : l'appli Next.js. Elle se lance depuis ce dossier.
- `audits/` : les audits GEO (entreprises de rénovation, et Zyfai).
- `outreach/` : les brouillons, le résumé de la prospection et le plan d'envoi depuis instatech.fr.
- `reports/`, `research_notes/` : la méthode de visibilité IA.

## Hypothèse

Des indépendants locaux (paysagistes, micro-crèches, rénovation) veulent savoir comment ils apparaissent dans les réponses des IA, et certains paieraient pour l'améliorer.

## Calendrier

- Date de début :
- Date limite (2 semaines maximum) :

## Ce qui s'est passé

- Les 5 et 7 décembre 2026, 39 mails à froid sont partis depuis l'adresse Gmail perso. Au soir du 7 décembre, il n'y avait aucune réponse (`outreach/resume-conversation.md`, `outreach/plan-instatech.md`).
- Décision du 7 décembre : envoyer depuis `paul@instatech.fr` après une chauffe du domaine, et offrir le checker gratuit dès le premier mail.
- Paul constate que l'outreach aux business locaux n'a pas donné de gros retours pour le moment.
- Des appels à froid à des boîtes de rénovation n'ont pas marché : d'après Paul (10 décembre 2026), elles ont toutes répondu qu'elles faisaient ça en interne, ou que ça ne les intéressait pas.
- Au 10 décembre 2026, `paul@instatech.fr` est en cours de chauffe et n'est pas encore prêt.
- Appels aux paysagistes du 11 décembre 2026 :
  - **Papyrus Paysage** (Sainte-Pazanne) a refusé : ils ont déjà quelqu'un qui s'occupe de leur visibilité.
  - **Ed'Garden** (Edgar Herlaud, Lambersart, ed-garden.com) était ouvert, mais a demandé un message écrit. Paul lui a envoyé ce message le 11 décembre : « Bonjour, J'ai essayé de vous appeler ce matin au sujet d'Ed'Garden. J'ai vu votre site, j'aide les entreprises locales à être plus visibles en ligne… Je suis ingénieur et peux vous montrer comment faire durant un call, seriez-vous dispo ? » (la formulation finale exacte peut légèrement différer). En attente de réponse.
  - Avant les appels, un test ChatGPT sans connexion a montré que les deux étaient déjà bien cités. Papyrus sort 1er pour « paysagiste à Sainte-Pazanne », mais n'apparaît pas pour Bouaye. Ed'Garden sort 1er pour « élagueur à Lambersart » et 4e pour « paysagistes à Lambersart ». Dire « vous êtes invisible » est donc un argument faible : c'est le manque précis qui sert d'accroche.

## Validation

| Question | Réponse (oui / non) | Preuve |
| --- | --- | --- |
| Des gens s'inscrivent-ils sans qu'on les relance ? | | |
| Reviennent-ils d'eux-mêmes ? | | |
| Paient-ils sans qu'on insiste ? | | |
| Reçoit-on au moins des retours ? | Non pour le mail à froid des 5 et 7 décembre, et non pour les appels à froid aux boîtes de rénovation | 39 mails, 0 réponse au soir du 7 décembre. Appels aux boîtes de rénovation : « en interne » ou pas intéressées |

## Prochain test

- Le test qui manque : le mail avec le checker gratuit, envoyé depuis `paul@instatech.fr` une fois la chauffe finie, à des paysagistes et des micro-crèches pas encore contactés.
- En attendant, Paul peut appeler 3 ou 4 paysagistes ou micro-crèches pour voir si le besoin existe chez eux.

## Verdict

**Tué le 11 décembre 2026.** Les quatre questions de validation ne sont pas passées : pas d'inscriptions spontanées, pas de retours hors refus, personne n'a payé. Le site instatech.fr passe à `projects/notre-conte-de-noel/`. Ce dossier reste pour l'historique (audits, outreach, checker).

## Enseignements

- Mail à froid depuis Gmail perso : 39 envois, 0 réponse (5 et 7 décembre 2026).
- Appels rénovation : « on gère en interne » ou pas intéressés (Paul, 10 décembre 2026).
- Paysagistes déjà bien cités par ChatGPT : l'argument « vous êtes invisible » est faible ; il faut un manque précis (11 décembre 2026).
- Reporter aussi dans `ideas/learnings.md`.
