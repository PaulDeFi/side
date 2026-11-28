---
name: geo-analysis
description: >-
  Diagnoses a lost AI answer by opening each cited URL and comparing it to the
  missing page, then writes one evidence-tied fix per gap. Use when running or
  deepening a GEO audit, when explaining why ChatGPT, Gemini, Perplexity, or
  Google AI did not cite a business, or when deciding how to fix an AI
  visibility problem. Also use when an audit stops at mention counts, robots.txt,
  or a generic article plan.
---

# Analyse GEO et correctifs

Tu expliques une réponse précise. Tu figes le passage, tu ouvres les URL que cette réponse a liées, tu compares chacune à la page absente, puis tu proposes un seul changement par écart. Un décompte de citations ouvre le dossier. Il ne dit pas quoi corriger.

Tu lis [reference.md](reference.md) au moment de classer l'échec. Tu n'inventes pas un mécanisme que cette page ne contient pas.

## Unité

Une ligne du dossier, c'est une requête, un moteur, une date, et le fait que la recherche web était allumée ou éteinte. Tu notes les noms dans l'ordre, et pour la cible l'un de ces trois états : absente, nommée sans son domaine, nommée et liée. Tu listes chaque URL écrite dans la réponse. Une page seulement consultée, si tu le sais, reste une consultation. Elle n'est pas une citation.

Quelques prompts dans une soirée ne séparent pas une omission stable du bruit. Tu l'écris tel quel. Le fan-out, le rang dans la liste récupérée par le moteur, et les répétitions que tu n'as pas faites restent « non observé ». Tu ne les remplis pas avec une cause plausible.

## Marche à suivre

1. Figer le passage avant toute recommandation. Sans date, moteur, prompt exact, état de la recherche web, noms et URL, tu t'arrêtes.
2. Ouvrir chaque URL citée. Noter le type (annuaire, plateforme de mise en relation, guide, liste « best X », comparaison, page de marque, fiche), la requête à laquelle le titre et le paragraphe extractible répondent vraiment, et les faits d'entité imprimés : nom, rue, ville, téléphone, métier, catégorie.
3. Ouvrir de la même façon la page la plus proche sur le domaine de la marque. Lire le code source, pas seulement la page rendue. Noter ce que le titre et les deux premières phrases disent, et si le métier, la ville et le téléphone sont dans le HTML.
4. Classer l'échec à partir de ces URL seules, avec la table de [reference.md](reference.md). Une branche par écart.
5. Écrire un correctif : six champs, un seul diff.
6. T'arrêter quand l'idée suivante ne se rattache plus à une URL citée, ou à une contradiction lisible entre les pages publiques de la marque et cette URL. L'enregistrer comme non mesurée. Ce n'est pas une tâche.

## Porte selon les URL du jour

Tu choisis le geste d'après les URL de cette réponse, pas d'après le métier supposé.

- Annuaires, plateformes ou guides, marque absente ou fausse sur ces URL : tu corriges ces fiches, puis la page que la recherche du nom va lire (métier, ville, téléphone dans le HTML). Tu ne lances pas un blog, un objectif de Domain Rating, ni une liste « meilleure entreprise » écrite par la marque.
- Listes « best X », comparaisons ou articles : tu traites d'abord la liste déjà citée, puis la page de marque que le moteur interroge ensuite. Une inscription d'annuaire ne ferme pas cet écart.
- Liste locale qui nomme des entreprises : présence et position sur cette URL. Les fiches qu'elle pointe restent des fiches.
- « Rénovation » n'est pas une ligne des études françaises lues. Le transfert « chantier = site local, dépannage urgent = annuaire » reste une hypothèse tant que les URL du jour ne le montrent pas.

Tu n'importes pas le mélange de sources d'un moteur vers un autre, ni celui d'un prompt logiciel vers un prompt de métier, ni celui d'une étude américaine vers une ville française. Yelp n'entre dans le plan que si une URL citée ce jour-là est Yelp.

## Les six champs

Chaque recommandation tient dans cet ordre.

1. **Échec observé.** L'URL, et le fait manquant ou contradictoire sur cette page.
2. **Actif.** Cette URL, ou une URL précise du domaine.
3. **Un seul diff.** Le changement de fiche ou de phrase. Pas un programme.
4. **Mécanisme.** Pourquoi le moteur aurait alors une ligne à reprendre : il a déjà cité cette URL, ou le chemin observé cherche ensuite le nom et a besoin d'une phrase dans le HTML. Si aucune source ne mesure que ce diff produit la citation, le mécanisme est une HYPOTHÈSE.
5. **Vérification.** Le même prompt, au moins deux fois, après que la page ou la fiche est publiquement à jour. Pour `robots.txt`, attendre environ 24 heures, puis une à deux semaines. Une mention nouvelle isolée est une confirmation faible.
6. **Refus.** Le geste que cet échec donne envie de faire, et qui ne ferme pas l'écart. Le prendre dans la table de [reference.md](reference.md).

## Ce que tu ajoutes à l'audit

Tu gardes le décompte et le tableau. Après les causes, pour la question cœur et pour chaque variante dont le type de source change, tu écris :

### Écart

L'URL citée, ce que son titre et son paragraphe répondent, et ce que la page de la marque ne porte pas. OBSERVÉ seulement pour ce que tu as lu. HYPOTHÈSE pour la raison que le moteur n'a pas dite.

### Correctif

Les six champs. Un diff.

### Non observé

Fan-out, rang dans la liste du moteur, consultations non citées, stabilité d'un jour à l'autre, quand tu ne les as pas.

### Refusé pour cet écart

Les gestes de la colonne Refus qui correspondaient à ces URL.

Le plan d'action reprend les diffs, dans l'ordre des URL citées, pas dans l'ordre d'un catalogue GEO. Le message au client ne promet pas une mention.

## Interdits, même si un modèle de livrable les propose

- Promettre que la prochaine publication, la prochaine fiche ou le prochain avis produira une citation.
- Livrer un `llms.txt`, un type schema.org, ou une bio d'auteur à la place de la phrase absente du HTML.
- Traiter un blocage de `GPTBot` ou de `Google-Extended` comme la cause d'une absence dans les réponses de recherche. `Google-Extended` ne coupe pas les AI Overviews ni AI Mode. Bloquer `GPTBot` retire l'entraînement.
- Publier sur Reddit pour être cité par ChatGPT.
- Citer un multiple de Domain Rating, un volume d'articles, ou une carte client Outrank comme la preuve qu'un geste unique fera citer un artisan.
- Acheter des avis, ou lancer une campagne d'avis sur une plateforme que cette réponse n'a pas citée.
- Réécrire le site sur l'adresse du siège légal quand les clients vont à l'atelier. Énoncer les deux, de façon stable.
- Se classer numéro 1 d'une liste écrite par la marque et attendre que le modèle le répète.
