---
name: find-email
description: >-
  Finds the best email for one local business: the manager's own address
  when it exists, checked before use, and the manager's first name from the
  French company register. Falls back to the address written on the site.
  Use after local-prospects and before outreach, or when an address looks
  generic (contact@, info@). Does not send.
---

# Trouver le bon email

Tu pars d'une fiche de `.cursor/skills/local-prospects/SKILL.md` (nom, ville, site). Tu rends un email et le prénom du gérant pour `.cursor/skills/outreach/SKILL.md`.

Chez un artisan seul, `contact@` arrive souvent chez le gérant. Le gain vient surtout du prénom : « Bonjour Florian » au lieu de « Bonjour, ».

Tu n'envoies rien.

## Ordre

1. **Le site.** Mentions légales, à propos, équipe, pied de page, contact. Une adresse au nom d'une personne (`prenom@`, `prenom.nom@`, une adresse Gmail ou Orange à son nom) passe avant `contact@`. Les mentions légales donnent souvent le gérant (directeur de la publication).
2. **Le gérant.** Registre gratuit, sans clé : `https://recherche-entreprises.api.gouv.fr/search?q={nom}&code_postal={cp}` dans `COMPOSIO_REMOTE_WORKBENCH` avec `requests`. Tu gardes le résultat dont le nom et le code postal correspondent, et `dirigeants[].prenoms` / `nom` / `qualite`. Pour une entreprise individuelle, le nom de l'entreprise est la personne. Deux résultats possibles et aucun ne correspond au site : pas de prénom. Deux gérants : « Bonjour, ».
3. **Hunter, si le domaine est à eux** (pas gmail, orange, free, hotmail, wanadoo). Lis `composio-mcp`, puis :
   - `HUNTER_DOMAIN_SEARCH` sur le domaine (gratuit si rien, environ 0,012 $ sinon). Tu gardes une adresse `type: personal` au nom du gérant.
   - Sinon `HUNTER_EMAIL_FINDER` avec prénom, nom, domaine (gratuit si rien).
4. **Vérifier** toute adresse qui n'est pas écrite sur leur site avec `HUNTER_EMAIL_VERIFIER` (environ 0,006 $). Tu ne gardes que `status: valid`. `accept_all`, `unknown`, `risky` : la vérification ne prouve rien, tu reprends l'adresse du site.
5. **Deviner** `prenom@domaine` ou `prenom.nom@domaine` seulement si le domaine n'est pas `accept_all`, et seulement avec `status: valid` à l'étape 4. Deux essais au plus par fiche.

Une adresse écrite sur leur site n'a pas besoin d'être vérifiée.

## Choix

1. Adresse au nom du gérant écrite sur le site.
2. Adresse au nom du gérant trouvée par Hunter ou devinée, `valid`.
3. Adresse générique écrite sur le site, avec le prénom du registre dans le « Bonjour ».

Une adresse non vérifiée, venue d'ailleurs que leur site, ne part jamais. Tu n'inventes pas un prénom : il vient du site ou du registre.

## Coût

Au plus environ 0,03 $ par fiche. Pour un lot, tu fais les étapes 1 et 2 pour tous (gratuites), puis Hunter seulement pour les domaines à eux, en une passe dans le workbench. Tu donnes le coût total à la fin.

## Ce que tu rends

Par fiche : email, type (gérant ou générique), source (URL du site, registre ou Hunter), statut de vérification, prénom et nom du gérant avec leur source.
