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

Une ligne du dossier, c'est une requête, un moteur, la surface (API ou application grand public), une date, le pays (testé depuis une connexion de ce pays), la langue, le profil (persona, budget, cas d'usage), et le fait que la recherche web était allumée ou éteinte. Tu conserves la réponse brute avec sa ligne. Une requête qui contient le nom de la marque va dans une colonne à part : elle ne compte pas dans la découverte, mais sa réponse se vérifie (prix, fonctions, faits faux). Les prompts viennent des clients (appels commerciaux, tickets, forums), pas des mots-clés SEO ; une formulation de métier et une formulation d'acheteur sont deux lignes. Le jeu couvre « meilleur X », « X vs Y », « alternative à X », le prix, et les questions de marque. Chaque prompt passe deux ou trois fois.

Tu notes les noms dans l'ordre, et pour la cible l'un de ces quatre états : absente, nommée sans son domaine, nommée et liée, recommandée (le choix que la réponse conseille). Tu notes à part le cas où une URL de la marque est citée comme source sans que la marque soit recommandée. Tu listes chaque URL écrite dans la réponse, et pour une liste, le rang de la cible. Une page seulement consultée, si tu le sais, reste une consultation. Elle n'est pas une citation.

Quelques prompts dans une soirée ne séparent pas une omission stable du bruit. Tu l'écris tel quel. Le fan-out, le rang dans la liste récupérée par le moteur, et les répétitions que tu n'as pas faites restent « non observé ». Tu ne les remplis pas avec une cause plausible.

## Lecture du jeu de prompts

Avant de diagnostiquer une réponse, tu lis l'ensemble :

- **Part de voix.** Sur les requêtes hors marque, la part des réponses où chaque nom est recommandé, pour la cible et pour chaque concurrent. Un nom absent de ta liste de concurrents y entre.
- **Requêtes sans recommandation.** Celles où aucune marque n'est conseillée. Tu les listes à part.
- **Carte des sources.** Les domaines les plus cités sur tout le jeu, et la présence de la marque sur chacun.
- **Faits faux.** Chaque fait faux d'une réponse de marque remonte à l'URL qui le porte. Le correctif vise cette URL. Si la réponse confond la marque avec une autre entité, tu notes laquelle, et l'accueil porte en HTML la phrase qui les distingue (nom, catégorie, domaine, pays).
- **Cohérence.** La même phrase de positionnement et les mêmes chiffres sur le site, la documentation, les profils sociaux et les fiches (G2, Capterra, GitHub, annuaires du secteur). Pour un produit, cette phrase suit le gabarit d'Olsina : « [Marque] est un [catégorie] qui aide [utilisateur] à [résultat] par [mécanisme]. » Deux descriptions contradictoires sur des sources indépendantes sont un écart : tu les cites, tu ne les traites pas comme une cause mesurée. Prix, fonctions et intégrations obsolètes sur ces fiches se corrigent auprès de leur propriétaire.
- **Priorité.** D'abord les requêtes d'achat (« meilleur », « le plus sûr », « vs », « alternative », « quels outils existent », prix) où un concurrent est recommandé, puis le reste.
- **Relance.** Le même jeu chaque mois, et après une nouvelle version de modèle ou un lancement concurrent. Les chiffres, définitions et FAQ des pages déjà citées ou déjà classées se relisent tous les 90 jours.

## Marche à suivre

1. Figer le passage avant toute recommandation. Sans date, moteur, prompt exact, état de la recherche web, noms et URL, tu t'arrêtes. Si le domaine a quelques semaines, ou si les impressions ou les pages indexées ont chuté, tu vérifies d'abord l'indexation, le canonical, le dernier crawl et les actions manuelles dans Search Console. Sans ce constat, tu n'écris pas de cause de pénalité.
2. Ouvrir chaque URL citée. Noter le type (annuaire, plateforme de mise en relation, guide, liste « best X », comparaison, page de marque, fiche, forum comme Reddit, vidéo comme YouTube), la requête à laquelle le titre et le paragraphe extractible répondent vraiment, et les faits d'entité imprimés : nom, rue, ville, téléphone, métier, catégorie.
3. Ouvrir de la même façon la page la plus proche sur le domaine de la marque. Lire le code source, pas seulement la page rendue. Noter ce que le titre et les deux premières phrases disent, et si le métier, la ville et le téléphone sont dans le HTML.
4. Classer l'échec à partir de ces URL seules, avec la table de [reference.md](reference.md). Une branche par écart.
5. Écrire un correctif : six champs, un seul diff.
6. T'arrêter quand l'idée suivante ne se rattache plus à une URL citée, ou à une contradiction lisible entre les pages publiques de la marque et cette URL. L'enregistrer comme non mesurée. Ce n'est pas une tâche.

## Porte selon les URL du jour

Tu choisis le geste d'après les URL de cette réponse, pas d'après le métier supposé.

- Annuaires, plateformes ou guides, marque absente ou fausse sur ces URL : tu corriges ces fiches, puis la page que la recherche du nom va lire (métier, ville, téléphone dans le HTML). Tu ne lances pas un blog, un objectif de Domain Rating, ni une liste « meilleure entreprise » écrite par la marque.
- Listes « best X », comparaisons ou articles : tu traites d'abord la liste déjà citée, puis la page de marque que le moteur interroge ensuite. Une inscription d'annuaire ne ferme pas cet écart.
- Liste locale qui nomme des entreprises : présence et position sur cette URL. Les fiches qu'elle pointe restent des fiches.
- « X vs Y » ou « alternative à X » sans page de la marque qui y réponde : une page de comparaison honnête sur le domaine, avec critères, sources, date, et ce que le concurrent fait mieux.
- Question « le plus sûr », un risque, ou « qui ne devrait pas » : la page de marque dit pour qui ce n'est pas, la limite, et ce qu'elle ne fait pas, en HTML. Tu ne la crées que si une URL citée porte déjà un risque ou une limite.
- URL de la marque citée, marque non recommandée : la page répond à la question sans dire pour qui la marque est le bon choix. Le diff ajoute cette phrase, avec le cas d'usage, la limite et le prix, en HTML.
- Fil de forum ou vidéo cité : tu notes la source. Tu ne publies pas pour être cité. Un fait faux dans ce fil se corrige par une réponse signée au nom de la marque.
- « Rénovation » n'est pas une ligne des études françaises lues. Le transfert « chantier = site local, dépannage urgent = annuaire » reste une hypothèse tant que les URL du jour ne le montrent pas.

Tu n'importes pas le mélange de sources d'un moteur vers un autre, ni celui d'un prompt logiciel vers un prompt de métier, ni celui d'une étude américaine vers une ville française. Yelp n'entre dans le plan que si une URL citée ce jour-là est Yelp.

## Les six champs

Chaque recommandation tient dans cet ordre.

1. **Échec observé.** L'URL, le fait manquant ou contradictoire sur cette page, et le nombre de pages du domaine touchées par le même écart.
2. **Actif.** Cette URL, ou une URL précise du domaine.
3. **Un seul diff.** Un changement, une URL cible, relu avant publication. La séquence d'exécution enchaîne ces diffs. Elle ne les remplace pas par un programme d'articles.
4. **Mécanisme.** Pourquoi le moteur aurait alors une ligne à reprendre : il a déjà cité cette URL, le chemin observé cherche ensuite le nom, ou la page doit d'abord recevoir des impressions sur la requête que le moteur lance. Si aucune source ne mesure que ce diff produit la citation, le mécanisme est une HYPOTHÈSE.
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

Le plan d'action reprend les diffs, dans l'ordre d'exécution ci-dessous. Le message au client décrit ce travail. Il ne promet pas une mention, il ne donne pas de prix, et il ne cite pas un outil interne.

## Exécution technique

Quand le travail est à faire, tu suis cet ordre. Tu sautes une étape dont l'écart n'est pas dans les URL du jour. Le détail opératoire est dans [reference.md](reference.md), section Exécution.

1. **Mesure.** Search Console sur le domaine : sitemap soumis, couverture d'index, impressions et position des requêtes métier + ville. C'est le chiffre corrélé aux citations chez Outrank (impressions Google sur 28 jours, 0,80). GA4 en second : sources `chatgpt.com`, `perplexity.ai`, `gemini.google.com`. Une réponse locale débouche souvent sur un appel sans visite, donc Analytics sous-compte. Tu ajoutes sur le formulaire de devis la question « Comment nous avez-vous connu ? », avec ChatGPT, Gemini, Perplexity et Google comme choix. Pour un logiciel, les inscriptions et démos venues de ces sources, dans GA4 ou PostHog. Les journaux serveur montrent si `OAI-SearchBot`, `ChatGPT-User`, PerplexityBot, `Perplexity-User` ou `Claude-User` ont récupéré l'URL cible : c'est une preuve de récupération, pas de citation.
2. **Page récupérable.** Une URL, métier et ville dans le title, le slug, le H1 et les deux premières phrases du code source. `OAI-SearchBot`, PerplexityBot, Googlebot et Bingbot autorisés, y compris au CDN. Canonical vers elle-même, pas de `noindex` ni de `nosnippet`. Présente dans le sitemap, soumise dans Search Console et dans Bing Webmaster Tools. Un lien interne depuis l'accueil, ancre métier + ville, dans le HTML. Prix et limites de l'offre (quotas, plans, fonctions incluses) en texte HTML, pas dans une image ni un onglet chargé en JavaScript. Une URL de la marque citée qui répond 404 ou redirige en chaîne : une 301 directe vers la page qui porte le fait. Données structurées : chaque prix ou offre du JSON-LD égale ce que la page affiche, prix de lancement compris. Une preuve citée ailleurs (llms.txt, PDF, capture) doit aussi figurer dans le HTML de cette URL.
3. **URL déjà citée.** La fiche ou la liste que cette réponse a liée : NAP identique, catégorie égale au métier, champ site web pointant vers l'URL de l'étape 2.
4. **Lien vers cette URL.** Depuis une page déjà citée pour cette requête, ou déjà classée sur métier + ville. La phrase autour du lien nomme le métier et la ville. La cible est la page de l'étape 2, pas l'accueil. Le chemin mesuré est lien, puis impressions, puis citations : la corrélation des backlinks vérifiés est 0,40, et celle du Domain Rating tombe à 0,12 une fois les impressions tenues constantes. Tu enregistres source, ancre, cible, date. Tu relis les impressions de cette URL dans Search Console après indexation, sur des semaines.
5. **Réécriture.** Seulement une page qui a déjà au moins 500 impressions et une position moyenne entre 4 et 25. En dessous, la page n'est pas dans l'ensemble récupéré. Changer le ton ne l'y met pas.

## Produit ou startup

Tu lis le cadre d'Olsina dans [reference.md](reference.md). Quatre couches : technique, contenu, autorité, renforcement. Une couche seule ne ferme pas l'écart. Le diff reste celui d'une URL du jour. Tu ne lances pas son calendrier, son agent presse, ni un volume de déclinaisons.

Le produit éclaté en quatre surfaces est un écart technique quand tu l'as lu : accueil marketing, application en JavaScript sur un sous-domaine, documentation sur un autre, blog sur un troisième ou sur Medium. Une entité, un domaine. Le titre dit ce que la page est, pas le slogan.

## Si le produit est un outil développeur

- Tu demandes à Claude Code, Cursor et d'autres agents de code une tâche réelle qui appelle le produit, sans le nommer, puis en le nommant. Tu notes s'ils le recommandent.
- L'agent installe le SDK avec la seule documentation publique. Tu exécutes l'installation et le code ; tu ne te fies pas au code généré.
- Tu notes où l'agent bloque : exemple obsolète recopié, appel déprécié, mauvaise version de paquet, authentification ou configuration ambiguë.
- Le correctif vise la page de documentation en cause : version, appel, étape d'authentification, en texte dans le HTML. Le changelog suit.
- Tu relances la même tâche après le correctif et après chaque version majeure.

## Interdits, même si un modèle de livrable les propose

- Inventer un fait que seul le client peut fournir (bio, chiffre, diplôme, photo, client nommé). Tu le lui demandes.
- Supprimer des articles, changer de domaine ou acheter des liens après une chute sur un site neuf, avant le constat Search Console de l'étape 1.
- Promettre que la prochaine publication, la prochaine fiche ou le prochain avis produira une citation.
- Livrer un `llms.txt`, un type schema.org, ou une bio d'auteur à la place de la phrase absente du HTML.
- Traiter un blocage de `GPTBot` ou de `Google-Extended` comme la cause d'une absence dans les réponses de recherche. `Google-Extended` ne coupe pas les AI Overviews ni AI Mode. Bloquer `GPTBot` retire l'entraînement.
- Publier sur Reddit pour être cité par ChatGPT.
- Citer un multiple de Domain Rating, un volume d'articles, ou une carte client Outrank comme la preuve qu'un geste unique fera citer un artisan. Un lien se juge à l'URL cible et aux impressions de cette URL.
- Poser Google Analytics comme preuve de visibilité dans les réponses. Analytics compte des visites. Search Console compte les impressions.
- Envoyer un lien vers la page d'accueil, ou acheter un pack de liens, pour fermer un écart dont la cible est une page métier + ville.
- Acheter des avis, ou lancer une campagne d'avis sur une plateforme que cette réponse n'a pas citée.
- Réécrire le site sur l'adresse du siège légal quand les clients vont à l'atelier. Énoncer les deux, de façon stable.
- Se classer numéro 1 d'une liste écrite par la marque et attendre que le modèle le répète.
- Tirer un fait d'une page de démonstration (nom fictif, « exemple illustratif ») : seul le HTML de l'URL réelle compte.
- Garder une requête de marque dans le taux de découverte.
