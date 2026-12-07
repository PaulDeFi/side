---
name: local-prospects
description: >-
  Finds one independent local business and one verified detail of theirs: a
  job on their site, a photo, or a Google review, with its place and URL.
  Drops groups, franchises, and anyone already emailed. Use when building a
  prospect list or preparing outreach for a landscaper, a micro-crèche, or
  another local trade. Does not send.
---

# Trouver un indépendant et un détail vrai

Tu sors une fiche. Sans un détail vérifié, il n'y a pas de lead.

Le secteur vient de la demande. Paysagiste et micro-crèche sont les secteurs retenus. La rénovation et l'hôtellerie sont écartées.

Tu n'envoies rien. Le mail se rédige ensuite avec `.cursor/skills/outreach/SKILL.md`, à partir de cette fiche seulement.

## Recherche

Lis le skill Composio `composio-mcp` (le même chemin que `.cursor/agents/researcher.md`) et commence par `COMPOSIO_SEARCH_TOOLS`.

1. Une recherche de lieux : métier + ville. Tu gardes les établissements opérationnels qui ont un site.
2. Tu vérifies qu'il n'y a qu'un établissement. « Nos agences », « le groupe », « rejoindre le réseau », une deuxième ville sous la même marque : tu passes.
3. Tu prends l'email écrit sur ce site. Un formulaire, un email d'exemple, une adresse de marque nationale : tu passes. Ensuite `.cursor/skills/find-email/SKILL.md` cherche mieux et le prénom du gérant.
4. **Le détail.** Tu ouvres leurs réalisations, leur galerie, leurs actualités, puis leurs avis Google. Tu gardes un seul élément, dans cet ordre de préférence :
   - un chantier avec son lieu écrit (« terrasse bois à Saint-Renan ») ;
   - une photo dont la légende dit ce qu'elle montre ;
   - un avis Google qui cite un travail précis.
   Tu notes le détail en quelques mots, le lieu s'il est écrit, la source (« votre site », « votre page Google », « vos avis Google ») et l'URL. Tu décris ce qui est écrit, pas ce que tu crois voir sur une image.
   Le texte des avis Google n'est pas lu par `GOOGLE_MAPS_GET_PLACE_DETAILS` en accès instantané : le site passe d'abord. Pour un lot, une seule passe dans `COMPOSIO_REMOTE_WORKBENCH` : la page d'accueil avec ses liens, puis au plus trois pages réalisations, galerie ou actualités par site.
5. Tu vérifies que l'adresse et le domaine n'ont pas déjà reçu un mail.
6. Optionnel : un concurrent indépendant de la même ville, seulement avec un fait vérifiable qui intéresse le lead (pubs actives dans la bibliothèque publicitaire Meta, par exemple), avec l'URL.

Le prénom seulement s'il est écrit comme la personne qui tient l'activité. Sinon « Bonjour, ».

Tu n'inventes pas un email, un prénom, un chantier, un lieu, un avis. Un champ manquant : la fiche ne part pas.

## Ce que tu rends

- **Eux.** Nom, ville, département, site, email, prénom ou « Bonjour, ».
- **Détail.** Le détail, le lieu ou « sans lieu », la source, l'URL.
- **Concurrent** (si trouvé). Nom, fait, URL.
