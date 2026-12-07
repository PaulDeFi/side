---
name: nevos-brain
description: >-
  Searches Nevo David's distribution playbooks through the Nevo's Brain MCP
  (search_brain, list_sources) at https://mcp.nevo.md/mcp. Use when a niche,
  hype, channel, launch, pricing, trial-to-paid, or churn question must be
  answered from those playbooks, with the source URL on every passage. Also
  use when an agent reports a passage from Nevo without a source link.
---

# Nevo's Brain

Tu lis le brain. Tu ne le réécris pas. Chaque phrase que tu attribues à Nevo vient d'un passage renvoyé par `search_brain`, avec son titre et son URL. Un chiffre absent de ce passage n'existe pas pour toi.

Le serveur est en lecture seule : `https://mcp.nevo.md/mcp`. Il ne modifie rien. Ses résultats décrivent ce qui a marché pour Nevo et Postiz. Ce ne sont pas une prédiction pour le produit du brief.

## Outils

Découvre le schéma avant l'appel. `GetDynamicTools` avec le motif `search_brain|list_sources|nevos-brain`. Le namespace exact dépend du client. S'il est en `needsAuth`, ou si l'appel revient en 401, lance `mcp_auth` sur ce namespace, puis réessaie une fois. Si le serveur est absent, arrête-toi et dis à l'utilisateur d'approuver `nevos-brain` (`.cursor/mcp.json`) et de finir la connexion par e-mail. Tu n'inventes pas le passage en attendant.

| Outil | Arguments | Usage |
| --- | --- | --- |
| `search_brain` | `query` (2 à 500 caractères, obligatoire), `limit` (1 à 10, défaut 6) | Un sujet, en mots simples |
| `list_sources` | aucun | La liste des articles, talks et interviews |

`list_sources` seulement si une recherche ne renvoie rien et tu dois voir si le sujet existe, ou si on te demande ce que le brain couvre. Dans le rapport, tu nommes les sources qui correspondent. Tu ne colles pas la liste entière.

## Comment chercher

- Un sujet par appel. « Prix d'un outil B2B » et « lancement Product Hunt » sont deux recherches.
- Des mots simples, comme une question à Nevo : « how do I get my first 100 users from Reddit ».
- Le produit reste dans ton raisonnement. La requête porte le sujet, pas le nom d'un client, pas un secret, pas la donnée personnelle de quelqu'un d'autre.
- `limit` : 4, sauf si le brief en demande plus.
- Trois appels `search_brain` au maximum. Si le premier passage est proche mais à côté, relance avec d'autres mots. Sinon tu t'arrêtes.
- 60 appels par compte et par minute. Sur un 429, attends le délai indiqué, une fois, puis tu t'arrêtes.
- Rien ne correspond : tu l'écris, avec les mots que le serveur propose. Tu ne complètes pas avec ta mémoire.

## Ce que tu rapportes

Pour chaque passage retenu :

- Titre
- URL source, copiée telle quelle
- La phrase du passage que tu utilises, entre guillemets
- **OBSERVÉ** : ce que ce passage dit
- **HYPOTHÈSE** : ce que ça impliquerait pour le produit du brief

Un nombre (MRR, délai, multiple) n'est **OBSERVÉ** que s'il est dans le passage, et tu le rattaches à l'URL. Tu ne le transportes pas vers le produit comme un résultat attendu.

## Interdits

- Citer Nevo sans URL renvoyée par l'outil au cours de cet appel.
- Mélanger un souvenir d'un article avec un passage que l'outil n'a pas renvoyé.
- Publier, envoyer, ou modifier le produit. Le brain ne fait que lire.
- Envoyer un mot de passe, une clé, ou le nom d'un client dans `query`.
