---
name: Film de Noël personnalisé
description: Utiliser pour produire ou réécrire le script, la voix et le montage d'un film de Noël animé personnalisé pour un couple (Notre Conte de Noël, instatech.fr) : collecte des infos, script oral, voix ElevenLabs, plans vidéo, montage, contrôle qualité et coût.
---

# Film de Noël personnalisé pour un couple (Notre Conte de Noël)

Recette pour produire UN film d'environ 90 s offert à une personne par son/sa partenaire. Code de référence : repo PaulDeFi/side, dossier `projects/notre-conte-de-noel` (`lib/pipeline/` : `script-style.ts`, `scenario.ts`, `voice.ts`, `video.ts`, `assemble.ts`, `quality.ts`). Méthode tirée des films d'exemple **publics** de Joshua (notrefilmdenoel.fr / unser-weihnachtsfilm.de, 85 s FR « Camille & Théo » et 83 s US « Jake & Emma ») et de nos films test v1 à v5.

Les exemples avec des prénoms (Paul, Maeva, Théo, Camille) servent d'illustration. Ne jamais les réutiliser pour un vrai client.

## 0. Règles absolues
- **Ne jamais lancer de génération, d'envoi de photo, de commande ou de paiement sur les sites de Joshua.** On télécharge et on observe seulement ses films publics.
- Ne jamais écrire, afficher ni coller une clé API (`FAL_KEY`, `ELEVENLABS_API_KEY`, `GEMINI_API_KEY`) dans un fichier, un message ou un journal. On peut citer leurs noms.
- Ne jamais présenter un détail inventé comme un souvenir réel du couple.
- Ne jamais présenter un couple fictif comme un vrai client.
- Dépenser seulement dans le plafond de coût du film (voir § 7). Pas de compte ni de dépense nouvelle sans accord de Paul.
- Pas de données personnelles de clients dans les notes, les skills ou les dépôts.

## 1. Collecter les infos (avant d'écrire une ligne)
À obtenir du formulaire client :
- **Prénoms**, avec leur graphie exacte (accents compris), et **qui offre à qui** : le destinataire est celui qui reçoit le film, l'acheteur signe la carte finale (« Pour X. Avec amour, Y. »).
- **Photo** (une suffit) : visage net. Sur le site : JPEG, PNG, WebP ou GIF, 5 Mo max, case « droit à l'image » obligatoire. Les conseils de cadrage détaillés ne sont pas documentés dans mes sources : voir la page photo du site.
- **4 à 5 faits réels**, un par moment du film :
  1. comment / où vous vous êtes rencontrés ;
  2. une anecdote ratée ou drôle ;
  3. une expression ou une blague à eux (Joshua : « faire un Théo ») ;
  4. un animal (nommé) ;
  5. un rituel (tarte du dimanche, pancakes du samedi) ou un lieu à eux (adresse, quartier).
- Optionnel : ce que le destinataire doit ressentir à la fin, cadeau, mot à ne pas oublier, ambiance (drôle, tendre, aventure, douce).

**Si des faits manquent :**
- **À faire** : rester sur le visuel (lieu, météo, objets de la photo) et sur de petits gestes anodins et plausibles (la farine sur le nez, un bonnet). Lister chaque détail inventé dans `inventedDetails` et le montrer au client avant la production. Si possible, redemander 2 ou 3 vrais détails.
- **Ne pas faire** : inventer un fait « sérieux » (décès, maladie, enfant, ex, travail), une date, un lieu réel ou un souvenir précis qui pourrait être faux (« le jour de votre mariage »).
- Dans les documents de travail, marquer `[à remplacer : ...]` à côté de chaque ligne qui attend un vrai fait. Ces marques ne doivent jamais entrer dans le texte envoyé à la voix (elles seraient lues à voix haute).
- Le code de scénario refuse la génération si le gabarit de secours est utilisé : un film ne part jamais d'un gabarit.

## 2. Structure du film (modèle Joshua, repris par notre `script-style.ts`)
Durée de référence : 85 s chez Joshua ; 90 s dans notre offre (120 s et 180 s existent aussi : **le texte parlé reste à 120–140 mots**, le surplus est de la musique). Nos films test faisaient 105 à 120 s.

| Moment | Repère Joshua (FR) | Notre règle |
|---|---|---|
| Carte titre muette : prénoms + sous-titre, plan large | 0–6 s | 5–6 s, sans voix, titre ajouté au montage |
| « Il était une fois » + lieu réel et précis | 6,6 s | 1re ligne parlée |
| Prénoms dans les 2 premières lignes | 14 s | puis « il / elle » ou un seul prénom |
| 4 à 5 moments, un fait réel chacun | 14–52 s | 1 ou 2 plans par ligne |
| Chute courte adressée à l'autre + « Joyeux Noël » | 52 s (« Avec toi, chaque jour est un dimanche ») | rappelle le rituel ou la blague |
| Reprise **musique seule** (plans déjà vus) | 55–79 s | 15–25 s |
| Carte finale « Pour X. Avec amour, Y. Joyeux Noël » sur la dernière image floutée | 79–85 s | 6–7 s, texte ajouté au montage |

Chez Joshua : environ 16 plans de 4 à 6 s, 4 décors (un par souvenir), surtout des plans moyens à deux, quelques gros plans de réaction, travellings et push-in lents, pas de sous-titres. Seulement 48 s de voix sur 85 s, soit environ 110 mots.

Notre cadre : 14 à 18 plans pour 90 s, chaque plan de 3,5 à 8 s, somme des durées = durée de l'offre ± 3 s. Premier plan et dernier plan **sans narration**. Les secondes sans voix au milieu (beauté, reprise) sont voulues.

## 3. Écrire le script
**Cible** : voix off d'un proche chaleureux qui raconte au coin du feu. **À l'oral**, pas un texte écrit.

À faire :
- 120–140 mots (hors balises), 8 à 10 lignes parlées, 40 à 55 s de voix.
- Phrases courtes, beaucoup de 3 à 8 mots ; **une seule** phrase de plus de 22 mots, au maximum.
- Contractions parlées : « y'avait », « il l'enlève jamais », « t'es », « plus osé bouger ». Quelques « bon. », « et là… ».
- Rythme varié : une phrase très courte (« Puis la grande roue les a montés. »), des phrases enchaînées, une pause « … » avant la chute. Jamais deux phrases de suite au même rythme.
- **Détails concrets et petits** : un objet, un geste, un nombre écrit en lettres (« douze selfies »).
- **Une blague tendre** sur un petit défaut de l'un des deux, jamais moqueuse (Joshua : « s'excusa trois fois »).
- **Un moment de magie douce et concret** (la neige qui tombe au bon moment, la boule à neige qui fait neiger dehors). Pas de fée ni de sorcier.
- Au moins 2 adresses directes (« Maeva… »).
- La fin parle au destinataire, rappelle un fait réel du début, puis « Joyeux Noël ».
- **Une ligne par plan** : chaque phrase tombe sur une image qui montre ce qu'elle dit.

À ne pas faire :
- Mots interdits (le code les refuse) : magique, merveilleux, inoubliable, éternel, précieux, féerique, « pour toujours », « plus beau que tout », « les deux amoureux », « le goût d'un chocolat chaud », « tissé d'étoiles ».
- Métaphores abstraites, listes de trois éléments, phrases symétriques (« X fait A, Y fait B »).
- Chiffres, parenthèses, émojis, point-virgule dans le texte parlé. « le héros » et « iel » sont interdits.
- Citer un élément avant qu'il apparaisse à l'image. Exemple v5 : la neige n'est dite que sur le plan « tout en haut de la grande roue », pas pendant la montée.
- Remplacer un prénom par « le héros » ou « l'enfant ».

**Ce que Paul a reproché (v3)** : « trop trop rigide, trop IA, pas du tout assez d'humain ». Il voulait de l'oral, de l'émotion, de la magie, et que l'on se projette sur ce que la personne veut voir.
Cause : un script écrit pour être **lu** (phrases longues, passé simple, 223 mots en 90 s d'après l'audit, aucune respiration).
- **v4** : phrases courtes, contractions, blagues, balises voix rares. Mais 163 à 169 mots selon le comptage, trop long.
- **v5** : 140 mots, rythme varié, fin adressée au destinataire, neige synchronisée avec l'image. Au moment de l'écriture, la voix et le film v5 n'étaient pas encore générés : ils attendaient le feu vert de Paul et ses vrais faits.

**Exemples mauvais → bon** (v3 → v4) :
- « Il était une fois, un soir de décembre, une fête foraine qui brillait plus fort que toutes les étoiles du ciel. » → « Il était une fois un marché de Noël, la nuit, et une grande roue qui clignotait de partout. »
- « Il a gagné… le petit renne. Maeva l'a adoré quand même. » → « Il visait le gros ours. Il a gagné un petit renne. Elle l'a plus lâché de la soirée. »

**Sortie attendue** (JSON) : `title, synopsis, phoneticNames, phoneticAliases, inventedDetails, endCard, chapters[{slot, planType, durationS, heading, narration, visual}]`. Le `visual` est écrit en anglais, sans marque, sans prénom ni texte à l'écran sauf les deux cartes.

**Garde-fous du code (`validateScenario`, 3 essais, erreurs renvoyées au modèle)** : nombre de plans, 120–140 mots, somme des durées ± 3 s, 1er et dernier plan muets, carte finale « Pour X. Avec amour, Y. », ouverture « Il était une fois », prénoms dans les 2 premières lignes parlées, dernier texte qui adresse le destinataire avec « Joyeux Noël », 4 à 7 balises sans deux de suite, mots interdits, au plus une phrase > 22 mots, au moins 4 moments tirés des réponses du client, pas de texte de gabarit. Longueur par plan : au plus floor((durée − 1) × 2,5) mots.

## 4. La voix
**Réglages par défaut du site** (`voice.ts`) : modèle **`eleven_v3`**, voix **Tristan Grech – Storyteller** (`hv6gVog5LgtIUX88Nmq8`, surcharge `ELEVENLABS_VOICE_ID`), **stabilité 0.0** (« Creative »), **similarité 0.75**, langue `fr`. Clé : `ELEVENLABS_API_KEY`.

À faire :
- Générer **plan par plan** (un appel par ligne), puis poser chaque phrase au début de son plan. Passer `previous_text` et `next_text` ; si l'API répond 400/422, réessayer sans eux. Utiliser une graine fixe par commande pour les reprises.
- En `eleven_v3`, la stabilité n'accepte que **0 / 0,5 / 1** et il n'y a pas de `speed`. Pour accélérer, utiliser `atempo` au montage (la voix est accélérée de 12 % au plus, au-delà il y a un avertissement).
- **Balises audio : 4 à 7 par film, jamais deux de suite.** Utilisées et validées à l'écoute : `[warmly]` (début et fin), `[softly]` et `[whispers]` (magie, tendresse), `[chuckles]`, `[laughs softly]` et `[laughs]` (après la chute drôle), `[playfully]` (réplique rapportée). Pas de balise dans chaque phrase.
- Prénoms : graphie exacte, plus un alias phonétique (`phoneticAliases`, ex. « Maé-lisse ») si la transcription de contrôle ne retrouve pas le prénom. Contrôler par transcription après la synthèse.
- Rythme visé : environ 130–145 mots/min (Joshua FR : 140 ; US : 121 ; le code compte 2,5 mots/s), environ 0,7 s de pause entre les phrases (Joshua : 12 pauses > 0,5 s, moyenne 0,7 s), ralentir sur la dernière phrase.
- Générer en mp3 puis convertir en 48 kHz.
- **Contrôle de prononciation** : ElevenLabs STT scribe_v1 (≈ 0,006 $ par film). faster-whisper « small » donne de fausses alertes sur les prénoms : ne pas s'y fier seul.
- Mesurer la durée de chaque mp3 **avant** de figer les durées de plans : plan ≥ voix + 1 s (sinon il faut décaler la ligne suivante).

À ne pas faire :
- Ne pas envoyer tout le script en une seule requête avec les réglages par défaut de l'API.
- Ne pas utiliser `eleven_flash_v2_5` pour le film final (expressivité plus faible, aperçus seulement). `eleven_multilingual_v2` est stable mais n'a pas de balises d'émotion.
- Ne pas poser un prénom seul entre deux points (« Un inconnu passe. Mehdi. » est entendu « mais dit »). Le mettre dans une phrase.
- Ne pas mettre de balise `[sighs]` : le code la remplace par `[excited]` (raison non documentée dans mes sources).
- Ne pas laisser la voix lire un texte écrit sans respirations ni mise en scène : c'est la cause principale du ressenti « robotique ».

**Historique de l'échec « robotique »** :
- Matilda (multilingue v2) : variation de hauteur 3,35 demi-tons.
- Nicolas en v3 (test v2) : 4,75 demi-tons, plage 13,4. **Paul l'a jugé « robotique ».** Causes (audit) : voix non dirigée (stabilité 0 sans mise en scène par plan), script écrit pour être lu, et dans le code d'alors une seule requête sans réglage avec une voix invalide.
- Tristan (v3, v4, v5) : voix plus chaude, **Paul : « la voix est meilleure »**. Les voix testées en plus : Hugo, Anatole, Marie, Léo, Guillaume, Sarah (échantillons `voice3/`).
- Voix de Joshua : non identifiée (notre clé n'a pas la permission `voices_read`). Son timbre est le plus proche de Hugo « Deep French Storyteller » (cosinus 0,981), puis Nicolas, puis Tristan.

**Mesures du concurrent à viser** (voix isolée) : FR homme 30–40 ans, F0 médiane 120 Hz, écart-type de F0 **5,5 demi-tons**, plage p5–p95 17 dt, énergie ±7,2 dB. US : 4,9 dt, plage 16. Ton : chaleureux, souriant et complice, du conte avec un clin d'œil, pas de solennité.

**Seuils du garde-fou qualité (`quality.ts`)** : variation de hauteur < 3,0 demi-tons = film refusé ; entre 3,0 et 4,9 = avertissement, **écoute humaine obligatoire** ; ≥ 4,9 = niveau Joshua. Tristan mesure 4,46 sur notre test v3, donc en zone d'avertissement : l'oreille décide. Attention : le code du site mesure l'étendue p10–p90, notre script local `qa_gate.py` l'écart-type, avec les mêmes seuils. Ces deux mesures ne sont pas équivalentes, à harmoniser. Ce n'est qu'un indicateur de monotonie, pas un jugement de naturel.

## 5. Les images et les clips
1. **Fiche personnages** à partir de la photo (modèle image `fal-ai/nano-banana-pro/edit`, 2K, 16:9, ≈ 0,15 $ l'image). Le prompt commence par « IDENTITY IS THE TOP PRIORITY » et décrit visage, mâchoire, nez, yeux, sourcils, barbe, teint, coiffure, âge. Style : Pixar léger, yeux agrandis de 10–15 % au plus, **sans embellir**. Générer 3 candidats, comparer à la photo (planche `ressemblance.jpg`), garder le plus ressemblant et le faire valider. Le plus ressemblant est en général **la photo refaite en 3D, même pose et même lumière** ; une planche de face perd la ressemblance. Pour les plans d'hiver, ajouter une 2e fiche « tenues d'hiver » comme référence, plus les recadrages des deux visages.
2. **Une image clé par plan** à partir de la fiche validée plus la photo réelle. Même rendu que la fiche. Régénérer seulement les plans ratés (variante « b »). Vérifier que l'image montre **le geste de sa ligne** (« il s'accroupit » ≠ assis sur les marches).
3. **Un clip par plan**, depuis l'image clé (image→vidéo, `generate_audio: false`, durée du plan + 0,5 s). Prompt de clip : 3D Pixar, mouvement doux, « same face, hair, glasses and outfit », bouche fermée ou sourire, « no morphing, no new characters, no text, no letters, no logo ». **Pas de prénom** dans le prompt vidéo (favorise le texte à l'écran). Contrôler la **dernière seconde** de chaque clip : sur les plans d'action, HappyWan dérape souvent après 4–5 s (personnage qui se retourne) ; demander 5 s plutôt que 8, car un clip coupé puis ralenti à 0,66 se voit.
4. **Modèles** (site, `providers.ts`) : **Seedance 2.0** (`bytedance/seedance-2.0/image-to-video`, 0,3034 $/s en 720p) pour les plans « héros » : accroche, tendresse, climax. **HappyWan** (`alibaba/happy-wan/image-to-video`, 0,10 $/s) pour les autres plans : larges, ambiance. Repli : une reprise, puis HappyWan. Variables : `VIDEO_MODEL`, `VIDEO_BASE_MODEL`, `VIDEO_HERO_PLANS`. Les films test v1 à v5 ont été faits en Seedance v1 pro fast (id retiré côté fal depuis).
5. **Résolution** : génération en 720p, **sortie 1920×1080**, 24 i/s (mise à l'échelle lanczos au montage). Seedance 1080p coûte 0,682 $/s, soit plus du double.
6. **Réutiliser les clips** : une nouvelle voix, un nouveau script ou un nouveau montage ne demande pas de nouveaux clips. Les films v2 à v4 ont réutilisé les clips de la v1 pour 0 $ côté fal.
7. **Aucun texte généré par l'IA dans l'image** : les titres, la carte finale et le générique sont ajoutés au montage.
- À ne pas faire : plusieurs personnes qui changent de visage ou de tenue d'un plan à l'autre ; enfant, marque ou personnage protégé ; doigts ou visage déformés (critère bloquant).

## 6. Le montage et l'audio (référence : `assemble.ts` et `scripts/09_assemble_v4.py`)
1. Titre : plan large, zoom lent, **5–5,5 s**, prénoms en gros + sous-titre (test : « Un conte de Noël rien qu'à eux »).
2. Plans : chaque clip coupé à sa durée ; fondus enchaînés de 0,4 s ; ralentir au besoin un clip trop court (jamais l'accélérer).
3. **Voix** : chaque phrase posée au début de son plan (+0,35 s dans le code). Le film dure la somme des plans, sans `-shortest` qui tronquerait le film.
4. **Reprise musicale** : 3 à 4 plans déjà vus, sans voix, 15–25 s.
5. **Carte finale** : dernière image floutée et assombrie, « Pour X. / Avec amour, Y. / Joyeux Noël », 6,5 s.
6. **Musique** : tapis sous la voix, plus fort pendant le titre et la reprise, **ducking** par sidechain, bouclage avec fondus d'entrée et de sortie et **crossfade** (une boucle franche est signalée comme défaut), fondu de 3 s à la fin. Bruitages discrets (cloches, ambiance de fête, boules de neige, feu, boule à neige). Test v3 : musique et bruitages ElevenLabs. **Droits** : ne livrer que de la musique à licence archivée (bibliothèque libre avec fiche de licence, ou ElevenLabs Music si Paul a confirmé les droits « film » : l'audit les a notés réglés, option `ELEVENLABS_MUSIC=1`).
7. **Loudness** : `loudnorm` en **deux passes**, cible **−16 LUFS** (tolérance ±1,5), true peak ≤ −1,5 dBTP (contrôle ≤ −1), LRA ≤ 12. Joshua : −16,3 LUFS, LRA 6,6. Nos films test sortent à −15,5 / −15,7. (Une ancienne grille QA disait −14 ; elle a été alignée sur −16 pour les films.)
8. **Hôte** : la box suffit (ffmpeg, ≈ 2 min pour 91 s en 1080p). Le Mac mini de Paul demande une approbation par commande tant que Réglages → Bot → Exécution sur l'ordinateur local n'est pas sur « Toujours autoriser » : une règle Allow ne suffit pas.
9. Export : MP4 H.264, `yuv420p`, CRF 18, **AAC 48 kHz stéréo**, `+faststart`, 1920×1080, 24 i/s. Garder le master 1080p (≈ 80 Mo) et livrer une version web (CRF 24, ≈ 35 Mo).

## 7. Coût et plafonds
- **Estimation pour 90 s** (audit, 16 plans) : images clés ≈ 2,4 $ + vidéo ≈ 18 $ (7 plans héros Seedance 2.0 × 6 s + 9 plans HappyWan × 6 s) + voix ≈ 0,25 $ ≈ **21 $ (≈ 19 €)**, pour un prix de vente de 39,90 € TTC (33,25 € HT). Tout en Seedance 2.0 : environ 29 $ de vidéo, **pas tenable** à ce prix. **Premier rendu complet mesuré** (test Inès & Mehdi, 91 s, 5 plans Seedance = 36 s, 8 plans HappyWan = 61 s) : **20,87 $** estimés (script Anthropic 0,60 · fiche + 17 images clés 3,00 · Seedance 10,92 · HappyWan 6,10 · voix 0,25), soit ≈ 18,8 €, **56 % du prix HT**. Seedance = la moitié du coût : viser **3 plans héros** (≈ −4 $). Le script a demandé 12 appels Anthropic à cause du validateur (nombre de mots).
- **Plafonds du code** : `VIDEO_BUDGET_USD` (25 par défaut sur main, 30 dans le patch #33), le rendu s'arrête avant de le dépasser ; max 3 reprises par plan ; prix lus à la seconde et au caractère (`ELEVENLABS_USD_PER_1K_CHARS` 0,22). Film test : plafond dur de 8 $ (journal `costs.md`).
- **Pour garder le coût bas** : valider scripts, voix et images clés **avant** de payer la vidéo ; réutiliser les clips ; refaire seulement la voix (≈ 1 400 caractères pour une version complète, quelques centimes) ; limiter les plans Seedance aux plans héros ; ne régénérer que les plans en défaut.
- Tenir un journal des coûts (`costs.md`) avec le modèle, la quantité et le total cumulé ; arrêter avant le plafond.

## 8. Checklist qualité avant livraison
Chaque point [B] est bloquant. Un humain regarde et écoute **100 %** des films, même si les contrôles automatiques passent.

- [B] Ressemblance avec la photo sur tous les plans et personnages stables (visage, coiffure, tenue).
- [B] Aucun défaut de mains ou de visage, aucun morphing ni scintillement.
- [B] Prénoms bien prononcés (écoute + transcription de contrôle) et bien écrits (accents) sur le titre et la carte finale.
- [B] Aucun texte généré par l'IA lisible dans l'image ; les cartes sont ajoutées au montage.
- [B] Musique : licence connue et archivée.
- [B] Durée : offre ± 3 s (le code tolère 4 s) ; tous les plans présents.
- [B] 1920×1080, H.264 `yuv420p`, 24 i/s, AAC 48 kHz stéréo.
- [B] Loudness −16 LUFS ±1,5, true peak ≤ −1 dBTP, aucun trou de silence > 1,5 s, pas d'écran noir ni d'image figée en cours de film.
- Voix : naturelle, pas de mot avalé, hauteur ≥ 4,9 demi-tons ou validée à l'oreille.
- Script : 120–140 mots, aucun mot interdit, au moins 4 faits réels utilisés, détails inventés listés et acceptés par le client, prénoms dans les 2 premières lignes, chute adressée + « Joyeux Noël », neige et autres éléments cités seulement quand ils sont à l'image.
- Cartes : titre avec prénoms, carte finale « Pour X. Avec amour, Y. Joyeux Noël », mention « Film généré par IA » (petite ligne en bas de la carte finale : « Film d'animation généré par IA · usage privé »).
- Rapport qualité enregistré sur la commande : le code **refuse la livraison sans rapport** (`ALLOW_UNCHECKED_DELIVERY=1` est une dérogation manuelle).
- Score de la grille QA films : ≥ 24/28, aucun 0 (détail dans `noel-qa/films.md`).
- Délai promis au client : film sous 24 h, avec une retouche.

## 9. Ce que je ne sais pas / à valider
- Le coût **facturé** d'un film : seulement estimé (≈ 21 $), l'usage fal et ElevenLabs n'est pas lisible avec nos clés.
- Le futur hôte de rendu (le montage ne tourne pas sur Vercel) : non décidé.
- Les réglages par type de plan (`PLAN_VOICE`) sont des valeurs de départ jamais validées à l'écoute.
- Les faits réels d'un client réel n'ont jamais encore alimenté un film complet : tous les films test ont des détails inventés.
