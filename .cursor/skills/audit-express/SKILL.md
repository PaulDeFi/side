---
name: audit-express
description: >-
  Prepares, within the hour, the free AI-visibility check promised in the
  outreach email: what ChatGPT, Gemini, and Perplexity answer when a local
  customer looks for the business's trade in its city, who is named instead,
  the cited URLs, and one fix tied to one of them. Writes the reply for Paul
  to send. Use when a prospect replies "oui" to an outreach email. Does not
  send.
---

# Audit express

Un prospect a répondu « oui ». Il attend sa réponse dans l'heure. Tu prépares un audit court et juste, et la réponse que Paul envoie lui-même depuis `paul@instatech.fr`.

Tu pars de sa fiche dans `projects/geo-instatech/outreach/` (nom, ville, métier, site, détail). Tu n'envoies rien.

## 1. Les réponses (20 minutes au plus)

Mêmes outils et mêmes règles que `.cursor/agents/researcher.md`, en version courte :

- Requête de base, comme un client : « Je cherche {un paysagiste / une micro-crèche} à {ville}, qui me conseillez-vous ? »
- ChatGPT, Gemini, Perplexity, recherche web activée. Deux passages par moteur sur la requête de base. Une variante une fois par moteur, avec la prestation de leur détail (« {prestation} à {ville} »).
- Pour chaque passage : moteur, requête, cité ou non, rang, autres noms dans l'ordre, URL sources affichées.
- Un outil qui ne renvoie pas une vraie réponse avec recherche web : tu l'écris. Tu ne le présentes pas comme ce que voit un client.

## 2. Le diagnostic (20 minutes au plus)

Lis `.cursor/skills/geo-analysis/SKILL.md`. Une seule URL citée à la place du prospect, mise face à sa page. Un écart, une correction rattachée à cette URL. Rien d'autre.

## 3. Ce que tu écris

`projects/geo-instatech/audits/<slug>.md` : le tableau des passages, les noms cités, l'écart et la correction, OBSERVÉ et HYPOTHÈSE séparés.

Puis la réponse, en texte simple dans le corps du mail, sans pièce jointe :

```
Objet : Re: Ce que ChatGPT répond sur {Entreprise}

Bonjour {prénom ou rien},

Voici ce que j'ai obtenu aujourd'hui en demandant « {requête} » :

- ChatGPT : {cité en position N / pas cité}. Il recommande {noms}.
- Gemini : {…}
- Perplexity : {…}

{Concurrent cité} sort notamment grâce à {URL ou page citée}. Sur votre site, {ce qui manque, en une phrase}.

Une chose simple à faire : {la correction, en une phrase}.

Si vous voulez qu'on regarde le reste ensemble, répondez à ce mail. Sinon, aucun souci, je ne vous relancerai pas.

Paul Laulan — Instatech
```

## Avant de rendre

- Chaque « cité » ou « pas cité » vient d'un passage de cette heure-ci.
- Pas « invisible » si un seul moteur l'a cité.
- Pas de prix, pas de promesse de résultat, pas de chiffre de Postiz ou de Nevo.
- Plus de 50 minutes passées : tu rends ce que tu as, avec ce qui manque écrit en clair.

Tu rends : le chemin de l'audit, la réponse prête à copier, le coût Composio, ce qui n'a pas pu être vérifié.
