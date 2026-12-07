# Branches, preuves, refus

Tu classes à partir des URL de cette réponse. Une ligne de la table est un écart. Le correctif permis est le seul diff. La colonne du milieu reste une HYPOTHÈSE : aucune source lue ne publie l'avant-après qui en ferait une tâche.

| Échec observé sur les URL de cette réponse | Correctif permis | Hypothèse, pas une tâche | Refus |
| --- | --- | --- | --- |
| Annuaire, plateforme ou guide cité ; marque absente ou fausse sur cette URL | Corriger cette fiche : nom, rue, code postal, ville, téléphone, catégorie égale au métier, zone. Recopier caractère pour caractère depuis le site public et la fiche Google | Le gain de citation après correction d'une fiche française. Aucun avant-après mesuré | Blog de 30 articles ; pack de 100 annuaires ; Yelp si aucune URL citée n'est Yelp ; liste « meilleure rénovation » auto-classée comme seul actif |
| Chemin du nom observé (nom + ville + avis, adresse ou site officiel) et aucune page du domaine ne porte le métier et la ville dans le titre et le HTML | Une page indexable : métier, ville, travail, téléphone, zone, dans le code source | Les pages pour des villes que le prompt n'a pas demandées | Une page mince par question ; une année dans le titre d'une page non mise à jour |
| Phrase utile absente du code source, présente dans le HTML de l'URL citée | Servir cette phrase en HTML, à l'endroit où la page citée la place | « Les deux premières phrases causent la citation » | Schéma, `llms.txt` ou bio d'auteur à la place du texte manquant |
| `OAI-SearchBot`, `User-agent: *`, ou le CDN, interdisent la récupération de l'URL qui aurait dû répondre | Autoriser le robot de recherche. Laisser `GPTBot` bloqué si le seul but est de refuser l'entraînement | « Ouvrir la porte produira la citation » | Un `Disallow` général pour « bloquer l'IA » ; bloquer `Google-Extended` en croyant sortir des AI Overviews |
| Deux surfaces, dont une URL citée, divergent sur le nom, l'adresse, le téléphone ou la catégorie | Aligner les fiches citées sur la chaîne publique. Si un JSON-LD contredit le texte visible, le faire coïncider | Qu'un écart d'un caractère fait tomber la marque | Un second nom commercial ; un JSON-LD qui contient une adresse que la page n'affiche pas |
| La réponse reprend l'avis d'un concurrent sur la fiche déjà ouverte, ou cette fiche n'a aucun avis pour la marque | Demander des avis de clients réels sur cette plateforme | « Plus d'étoiles garantit la mention » | Acheter des avis ; une campagne d'avis découplée des URL citées |
| Liste « best X » indépendante, récente, citée sur plusieurs prompts, marque absente, critères compatibles | Proposer au propriétaire un fait vérifiable, une capture, un accès de test, ou la correction d'une entrée fausse. Suivre la position, pas seulement la présence | Que la place cause la mention | Acheter une place sur une liste que personne ne cite ; se classer n° 1 de sa propre liste |
| Recherche `site:` ou page de marque ouverte sans fait citable (prix, zone, délai, documentation) | Ajouter ce fait en HTML sur la page canonique, avec la date et la base | Le gain isolé d'une statistique, d'une FAQ ou d'un encadré auteur | Réécrire le ton ; bourrer les mots de la requête ; publier un article dont l'angle est vide |
| La page métier + ville existe, est dans le code source, est indexable, et ne figure ni dans les URL citées ni dans les résultats de cette requête | Un lien depuis une page déjà citée ou déjà classée sur métier + ville, vers cette URL. La phrase autour du lien nomme le métier et la ville. Le champ site web d'une fiche déjà citée est ce lien | Que le lien produise la citation. Corrélation des backlinks vérifiés avec les citations : 0,40. Corrélation partielle du Domain Rating, impressions constantes : 0,12. Le chemin lu est lien, puis impressions, puis citations | Un objectif de Domain Rating ; un pack de liens ; un lien vers l'accueil ; un article sur un site qui ne traite ni le métier ni la ville |

Si les URL ne tombent dans aucune ligne, tu écris « non observé » et tu ne choisis pas la ligne la plus proche.

## Ce que les mesures autorisent à dire

Ces faits servent à choisir la branche et à refuser un transfert. Ils ne remplacent pas les URL du jour.

**Outrank n'est pas un diagnostic.** La page [AI visibility](https://www.outrank.so/ai-visibility) vend un plan de questions, un article par jour sur le domaine, et des backlinks. Elle dit que se classer sur Google est le même travail, que la mesure interne porte sur les positions, les pages indexées et les backlinks, et que les citations se lisent dans Ahrefs. La FAQ refuse la garantie de mention. Sur 200 sites clients, la corrélation de rang la plus forte avec le total de citations est celle des impressions Google sur 28 jours (0,80). Une fois les impressions tenues constantes, la corrélation partielle du Domain Rating tombe à 0,12. Ce sont des corrélations sur des sites déjà publiés, surtout hors ChatGPT (4,8 % des événements Ahrefs de cet échantillon). Elles décrivent des sites dont les citations sont des articles. Elles ne disent pas qu'un artisan a besoin d'un Domain Rating de 30 avant qu'une ligne d'annuaire puisse être citée. Source : [How to get cited](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).

**ChatGPT et les listes ne sont pas le même objet que Perplexity.** Dans le banc Outrank du 20 octobre 2026 (96 questions, 2 671 sources liées), la part « blog » est 17 % pour ChatGPT, 85 % pour Perplexity, 74 % pour Gemini, 94 % pour Claude. ChatGPT a cité 1 listicle sur 66 ouvertes, et 0 page Reddit sur 485 ouvertes. 85 % de ses recherches étaient des recherches `site:` sur un domaine de marque. Lire « 74 % de blog » comme « ce que ChatGPT cite » contredit la section ChatGPT de la même étude. Source : [AI citations](https://www.outrank.so/ai-citations).

**La page récupérée pèse plus que sa réécriture.** Le préprint de 2026 ([arXiv:2610.15033](https://arxiv.org/abs/2610.15033)) trouve que chaque page citée par ChatGPT dans son corpus figurait dans ses propres résultats de recherche, que la fréquence de récupération explique 32 % de la variation intra-site des citations sur 90 jours, et les traits de page 2,8 %. Le même jour, les pages citées se recouvrent à 15 %. Le résultat GEO de 2024 (« +30 à 40 % » avec statistiques et citations) mesurait une part de mots dans un jeu de sources déjà récupérées. C-SEO Bench, au NeurIPS 2025, ne le retrouve pas comme effet général sur le rang de citation. Donc : être dans la liste que le moteur a récupérée, et y mettre un fait extractible. Réécrire le ton n'est pas le correctif.

**Le local français se lit sur l'annuaire déjà cité.** KlarkLabs, 20 octobre 2026, 15 métiers × 12 villes, API ChatGPT et Perplexity : PagesJaunes dans 34 % des réponses ChatGPT, 6 fois chez Perplexity. 21 % seulement des entreprises nommées par ChatGPT le sont aussi par Perplexity pour la même question. Le métier change l'objet : le site local domine pour une agence, un avocat, un expert-comptable ; le serrurier et le restaurant basculent vers l'annuaire. Happia, juillet-novembre 2026 : PagesJaunes cité sur 76 % des questions locales, et sur 1,6 % chez Perplexity. Six fiches exactes valent mieux que trente fiches à moitié remplies. FaireDuBruit, septembre 2026, sur « électricien Quimper » : d'abord un annuaire, puis une recherche par nom, ville, et « avis », « adresse » ou « site officiel ». 77 % des pages d'entreprises citées ont la ville dans le titre. Ces études n'ont pas mesuré si s'inscrire change les citations. L'application grand public, avec cartes, peut différer de l'API. Sources : [KlarkLabs](https://klarklabs.com/blog/etude-entreprises-recommandees-chatgpt), [Happia](https://happia.fr/blog-annuaire-professionnel-gratuit-ia-2026), [FaireDuBruit](https://en.fairedubruit.com/ai-visibility/how-to-appear-in-chatgpt-for-a-local-search/).

**Les avis et la fiche Google ne sont pas une explication lue sur le compteur.** Aucune étude ouverte ne relie un champ de fiche Google, un nombre d'avis ou une inscription d'annuaire à un taux de citation. Une note élevée est souvent la base de la catégorie, pas le séparateur. Tu peux décrire la fiche (note, volume, adresse) comme un fait. Tu ne dis pas qu'elle explique l'absence.

**Google dit quoi mettre dans la page, pas quoi schema ajouter.** Pour un lien d'appui dans AI Overviews ou AI Mode, la page est indexée et éligible à un extrait. Les informations importantes sont dans le texte. Aucun fichier machine ni type schema.org spécial n'est requis. `noindex`, `nosnippet` et `max-snippet` limitent aussi ces fonctions. Source : [Google, AI features](https://developers.google.com/search/docs/appearance/ai-features).

**`llms.txt` n'est pas un correctif.** Outrank vend un générateur et écrit que le fichier ne remplace pas le fait d'être cité ailleurs. Ahrefs, juin 2026, tel que repris par Outrank : sur environ 137 000 domaines, 97 % des fichiers valides n'ont reçu aucune requête en mai 2026. SE Ranking, via Search Engine Journal, sur environ 300 000 domaines : pas de lien mesurable avec la fréquence de citation.

## Extraction, seulement si l'URL de la marque a été ouverte

Tu entres dans cette branche quand l'URL de la marque a été explorée ou classée et que la réponse n'en a pas extrait le fait, et quand la page citée confirme l'écart. Ordre publié par Outrank le 19 octobre 2026 ([Why ChatGPT skips your site](https://www.outrank.so/blog/why-chatgpt-skips-your-site)) :

1. `OAI-SearchBot` n'est pas interdit, ni par `User-agent: *`, ni par un pare-feu qui bloque les robots d'IA alors que `robots.txt` les autorise.
2. Le fait est dans le code source. Les robots d'OpenAI, ClaudeBot et PerplexityBot téléchargent souvent le JavaScript et ne l'exécutent pas. Gemini, sur l'infrastructure de Googlebot, rend la page. Si le prix, la zone ou la phrase sont absents du source et présents dans le source du concurrent cité, tu sers ce texte en HTML.
3. Le titre et l'ouverture portent les mots que le modèle a ajoutés (la ville, « avis », le métier précis) seulement si la page traite vraiment ce travail et qu'elle est à jour. Une année dans le titre d'une page qui n'a pas été mise à jour est la page qui perd la place dès qu'on vérifie.
4. Le fait est sous l'intertitre qui pose la question, là où la page citée le place. La règle « deux premières phrases » est une règle éditoriale. Le journal « environ 36 pages ouvertes, 4 citées » montre que peu de pages survivent. Il n'isole pas la première phrase comme cause.

Tu ne publies pas un article dont le brief n'a pas d'angle : une donnée propre, une expérience, un outil (calculateur, tableau comparatif), ou un exemple que les pages déjà citées n'ont pas. Si l'angle est vide, tu n'écris pas.

## Exécution

Tu ne fais une étape que si l'audit du jour a l'écart qu'elle ferme. Tu notes ce que tu as lu (OBSERVÉ) et ce que la corrélation ne prouve pas (HYPOTHÈSE).

### Mesure

Search Console est l'instrument des impressions, le précurseur qu'Outrank corrèle aux citations (0,80 sur 28 jours, 200 sites). Tu vérifies : propriété du domaine, sitemap soumis, pages indexées, requêtes qui contiennent le métier et la ville, impressions, clics, position moyenne. Une page sous 500 impressions n'entre pas dans la réécriture.

GA4 vient après. Tu crées la propriété, tu poses la balise sur le domaine, et tu regardes les referrals `chatgpt.com`, `perplexity.ai`, `gemini.google.com`. Les AI Overviews restent souvent dans `google / organic`. Un appel parti d'une réponse ne crée pas de session. Tu le dis dans l'audit. Sur le formulaire de devis, un champ « Comment nous avez-vous connu ? » avec ces assistants et Google. C'est le résultat qu'un patron peut compter. Tu n'inventes pas un numéro de téléphone. Si le site a déjà un numéro de suivi distinct de celui des annuaires, tu le nommes. Sinon, tu laisses le champ.

### Page récupérable

Une seule URL pour le métier et la ville demandés par le prompt.

- Title, slug, H1, deux premières phrases du **code source** : métier, ville, travail. Téléphone et zone dans le même HTML.
- `robots.txt` cité mot pour mot. Autorisés : `OAI-SearchBot`, PerplexityBot, Googlebot, Bingbot. Un `Disallow` sous `User-agent: *` bloque aussi la recherche. Le CDN ou le pare-feu peut bloquer alors que le fichier autorise : tu le vérifies. Cloudflare a un blocage des robots d'IA en un clic. Tu le laisses ouvert pour les robots de recherche.
- Canonical vers cette URL. Pas de `noindex`, `nosnippet`, `max-snippet:0`.
- La page est dans le sitemap. Tu la soumets dans Search Console (inspection d'URL) et dans Bing Webmaster Tools. L'indexation n'est pas garantie. L'indexation Google sert les AI Overviews. Que la soumission Bing, ou une fiche Bing Places, fasse entrer la page dans la recherche ChatGPT reste une HYPOTHÈSE : aucune étude lue ne le mesure.
- Lien interne depuis l'accueil et depuis la page métier, ancre « métier + ville », présent dans le HTML, pas seulement dans un menu chargé au clic.
- JSON-LD `LocalBusiness` seulement s'il répète le nom, l'adresse et le téléphone visibles. Il ne remplace pas la phrase.

### Lien

Tu écris une ligne par lien : URL source, ancre, URL cible, date.

La cible est la page métier + ville. La source est une URL que cette réponse a déjà citée, ou une page classée sur la même requête métier + ville (le top des résultats Google ou Bing de cette requête). Le champ « site web » de PagesJaunes, Travaux.com ou de l'annuaire cité compte, et il passe avant un article invité.

Outrank place des encarts de 250 à 350 mots sur des blogs à Domain Rating 30 ou plus, et des échanges entre clients. Il dit que ce n'est pas de la presse. Pour un métier local, un blog à Domain Rating 30 qui ne se classe pas sur la requête ne rejoint pas la liste récupérée. Tu ne l'achètes pas pour fermer cet écart.

150 backlinks vérifiés ou plus vont, dans l'échantillon Outrank, avec une médiane de 98 citations contre 6. Ce sont des sites dont les citations sont des articles. Tu ne fixes pas un quota de liens à un artisan. Tu comptes les impressions de l'URL cible dans les semaines qui suivent l'indexation du lien.

### Réécriture

Réservée à une page déjà à 500 impressions ou plus, position moyenne 4 à 25. Tu reprends les questions réellement posées dans Search Console comme intertitres, la réponse dans les premières phrases, un fait daté que les URL citées n'ont pas. Tu ne crées pas une page mince par question : chez Outrank, ces pages ont un taux de clic de 0,79× les autres articles du même site en positions 4 à 10.

## Cadre Olsina

Deck « How to Get Recommended by ChatGPT in 2027 », Victoria Olsina, Fabric / Wintermute, 57 pages. Elle décrit comment une startup devient recommandable. Ce n'est pas une étude d'avant-après. Tu t'en sers pour nommer l'écart. Le diff reste une ligne de la table ci-dessus, ou une contradiction lue entre les pages publiques.

Elle pose le problème ainsi : l'absence ne vient pas d'un manque de contenu ni d'effort. Le système n'arrive pas à comprendre, vérifier et réutiliser ce qui est publié. S'il ne peut pas expliquer ce que tu fais, il recommande quelqu'un d'autre. Quatre tâches : te classer dans une catégorie cherchable, t'expliquer, te comparer, te faire confiance. L'image du perroquet reprend les quatre couches : est-ce qu'il t'entend, est-ce qu'il comprend, qui parle et avec quelle preuve, est-ce qu'il l'entend ailleurs.

Elle attribue deux chiffres, avec ses réserves. Environ 18 % de conversion : dans un jeu client suivi 13 mois, les visites venues d'un LLM convertissaient le mieux, et leur volume restait bien plus petit que le SEO ou le direct (Search Engine Land, février 2026, selon elle). 81 % des acheteurs B2B ont utilisé un LLM pendant le parcours (6sense, 2026 B2B Buyer Experience Report, selon elle). Tu les rapportes comme ses attributions. Tu ne les poses pas comme la cause d'une absence locale.

### Technique

Trois questions : est-ce qu'une machine peut crawler, est-ce que le HTML se lit sans exécuter le JavaScript (React, Angular, Next), est-ce que le balisage et les définitions se parsent. Six règles chez elle : le produit existe en HTML ; `sitemap.xml`, `robots.txt` et `llm.txt` ; un domaine, pas une quarantaine de sous-domaines, la même entité répétée ; une page d'autorité par concept ; un titre qui dit ce que c'est, pas un slogan ; des données structurées.

L'écart qu'elle décrit sur un site d'ingénieur : l'accueil raconte la marque, l'application est en JavaScript sur `app.`, la doc sur `docs.`, le blog sur un autre sous-domaine ou sur Medium, et les titres ne disent pas le sujet. Tu le notes quand tu l'as ouvert.

`llm.txt` est dans sa liste de crawl. Le fichier mesuré ailleurs dans cette page est `llms.txt`, et il ne remplace pas la phrase absente du HTML. Tu ne le livres pas à la place de cette phrase. Le schéma ne remplace pas le texte visible.

### Contenu

Elle oppose ce que les startups publient (annonces, partenariats, tribunes, changelogs) à ce qu'un système réutilise : une définition de catégorie, une explication directe, un risque, une comparaison. « For those who demand more » ne se cite pas. « Audited by [x], SOC 2 » se cite. Il faut la définition, le mécanisme, la contrainte, la comparaison, le risque.

Six types, une page chacun, seulement si une URL citée est de ce type ou si la question du jour est cette question et que la page de marque n'y répond pas :

1. Explainer canonique. « Qu'est-ce que X », phrase quotable.
2. Spoke. Un risque, un mécanisme ou une contrainte.
3. Référence. Prix, limites, paramètres, datés.
4. Page produit. Ce que c'est, pour qui, ce que ça ne fait pas.
5. Comparaison. A contre B pour un cas d'usage, avec critères.
6. Qualification négative. Qui ne devrait pas l'utiliser.

Ses exemples Fireblocks illustrent les types (glossaire, billet signé, rapport, page solution, comparaison à critères). Tu ne les copies pas. Un article sans donnée propre, sans expérience, sans tableau ou sans fait que les pages citées n'ont pas : tu ne l'écris pas.

Règles d'écriture, les siennes, pas une cause mesurée dans ce deck. La réponse d'abord, environ 50 mots, puis le contexte : elle appelle ça la section la plus citée d'une page. Intertitres, listes, tableaux. Un fait, une définition, un cadre, un exemple. Les sous-questions et les cas limites. La question telle qu'une personne la pose. Tous les 90 jours : chiffres, définitions, FAQ. Un auteur, une source, un constat de première main. Un schéma ou un tableau quand il porte un fait que le texte dit aussi.

### Autorité

La confiance est ce que les autres disent, pas ce que la marque dit d'elle-même. Elle écarte le communiqué (astérisque sur la slide, sans note), le nombre d'abonnés et les logos. Elle retient une mention indépendante, un contenu pédagogique plutôt qu'une annonce, la même description d'une source à l'autre, une validation de communauté.

La phrase canonique : « [Marque] est un [catégorie] qui aide [utilisateur] à [résultat] par [mécanisme]. » Un rapport « état de [sujet] » dure plus qu'une annonce de levée. Nommer la limite rend la page citable, chez elle, parce qu'elle a l'air vérifiable. Si les sources indépendantes ne disent pas la même catégorie, son schéma de décision est : donnée incohérente, risque de hallucination, ne pas citer. C'est son modèle. Tu le notes comme HYPOTHÈSE. L'écart observable est la contradiction, mot pour mot, entre les URL que tu as ouvertes.

Son échelle : 1 mention = intéressant ; 10 mentions cohérentes de sources indépendantes et fiables = crédible ; réparties = digne de confiance. Ce n'est pas un seuil à atteindre. Tu comptes les mentions lues, tu ne complètes pas jusqu'à 10.

Liste de signaux à ouvrir, pas une campagne : page à propos identique d'une plateforme à l'autre, LinkedIn, X, GitHub, un annuaire neutre, une prise de parole ou un podcast, une étude ou une revue tierce, un fil de forum. Tu corriges un fait faux là où il est écrit. Tu ne publies pas pour être cité. Son agent qui pitch des journalistes chaque matin est sa méthode. Ce n'est pas une tâche.

### Renforcement

Une page utile est un endroit où le message s'entend. Le but chez elle : les mêmes faits, repris par des sources indépendantes. Décliner un livre en centaines de formats est son cas, présenté à Chiang Mai SEO 2026. Tu ne fixes pas un volume.

L'ordre qu'elle affiche, en attribuant le constat « où les LLM trouvent l'information » à Surfer, octobre 2026, sans tableau dans ce deck : Reddit, YouTube (titre, chapitres, transcription), Wikipédia, LinkedIn, sites pédagogiques tiers (guides, listes, comparaisons), X en dernier (court, éphémère, souvent anonyme). Ce deck ne donne pas les parts. Tu ne remplaces pas par cet ordre le mélange mesuré ailleurs : dans le banc Outrank du 20 octobre 2026, ChatGPT a cité 0 page Reddit sur 485 ouvertes et 1 listicle sur 66. Une surface n'entre dans le plan que si une URL citée ce jour-là est cette surface.

### Les quatre ensemble

Technique sans contenu, contenu sans technique, contenu sans autorité, autorité sans renforcement, renforcement sans contenu : elle les marque comme insuffisants. Les quatre ensemble sont son critère. Ça ne crée pas cinq tâches. Ça t'empêche de fermer un écart de phrase manquante avec un fichier, un schéma, ou une série de posts.

Ses dix gestes, dans l'ordre, ramenés à ce que cette page autorise : tester l'accès des robots et lire les pages en HTML ; écrire l'entité et l'aligner ; structurer la page qui répond (intertitres, FAQ, tableau, liste) ; avoir la page du type que la question demande (produit, liste déjà citée, comparaison, alternative) ; montrer une preuve de première main ; obtenir la mention sur une source déjà citée ; reposer les questions des clients et suivre les mentions ; décliner un fait déjà publié, pas un calendrier ; contribuer là où une URL citée est déjà un forum, un podcast ou un entretien. Le suivi des visites reste Search Console puis GA4. Elle nomme Peec AI comme tracker : tu ne l'exiges pas. Analytics ne prouve pas une citation.
