# Leçons — film test Inès & Mehdi (12/12/2026, couple fictif interne)

Résultat : out/film-ines-mehdi.mp4, 91 s, 1920×1080 24 i/s, AAC 48 kHz, −15,9 LUFS, true peak −1,3 dBTP, LRA 6,4, aucun silence > 1,5 s ni écran noir. Coût ≈ 20,87 $ (≈ 18,8 € soit 56 % de 33,25 € HT).

## Ce qui a marché
- **Fiche personnages** : le candidat A (la photo refaite en 3D, même pose, même lumière) est le plus ressemblant. La planche de face (B) perd la ressemblance. C (tenues d'hiver) sert de 2e référence pour les plans de Noël. Recette gagnante pour les images clés : fiche A + fiche C + recadrages des deux visages.
- **Continuité** : visages, tenues et chien stables sur les 13 plans, aucun morphing visible sur les images de contrôle (3 par clip).
- **Script prod** (claude-sonnet-4-6 via scenario.ts) : bon ton oral, une blague qui revient (« jamais redescendue »), une chute qui rappelle la rencontre (« c'est tout près »).
- **Reprises peu chères** : 4 images et 4 voix refaites pour ≈ 0,66 $ au total. Toujours valider images et voix avant de payer la vidéo.
- **Montage sur la box** : 2 min 10 pour 91 s en 1080p (lanczos + unsharp léger), loudnorm 2 passes dans la cible du premier coup.

## Ce qui a coincé
- **Mac mini** : la règle Allow ne suffit pas. Chaque commande shell sur le Mac demande une approbation sur l'ordinateur, sauf si Réglages → Bot → Exécution sur l'ordinateur local = « Toujours autoriser ». Sans ça, le montage se fait sur la box (aucune différence de qualité : ffmpeg identique).
- **Clip qui dérape en fin de plan** (plan 4, HappyWan 8 s) : après ≈ 4,5 s le personnage se retourne sur l'escalier. Coupé à 3,6 s et ralenti à 0,66, ce qui reste visible. → Pour un plan d'action, demander un clip court (5 s) et regarder la DERNIÈRE seconde de chaque clip, pas seulement le milieu.
- **Image qui ne colle pas au texte** (plan 3) : « Il s'accroupit », mais Mehdi est assis sur les marches. → Contrôler chaque image clé contre le verbe de sa ligne avant la vidéo.
- **Voix plus longue que le plan** (ligne 4 : 6,0 s sur un plan de 5 s) : il a fallu décaler la ligne suivante (voice_offset 1,9 s). → Mesurer la durée de chaque mp3 avant de figer les durées de plans ; plan ≥ voix + 1 s.
- **Contrôle de prononciation** : faster-whisper « small » donne de fausses alertes (« Mehdi » → « mais dit », « Il était » → « Il est à »). ElevenLabs scribe_v1 est fiable et coûte ≈ 0,006 $ par film : l'utiliser comme contrôle.
- **Prénom isolé** : « Un inconnu passe. Mehdi. » est entendu « mais dit » même par scribe. Dans une phrase (« Mehdi fait sauter une crêpe »), il est bien reconnu. → Ne pas poser un prénom seul entre deux points.
- **Script : 12 appels Anthropic** (refus du validateur, surtout le nombre de mots) pour 0,60 $. Acceptable, mais à surveiller.
- **Pas de vraie reprise musicale** (15–25 s de plans déjà vus) : seulement deux respirations de 4–5 s (plans 10 et 12). Le film colle à 91 s mais s'écarte du modèle Joshua.
- **Coût** : Seedance = 10,92 $ pour 36 s (5 plans), soit 52 % du film. HappyWan = 6,10 $ pour 61 s.

## À essayer au prochain film
- 3 plans héros Seedance au lieu de 5 (gain ≈ 4 $), ou des plans héros plus courts (5 s).
- Mention IA : petite ligne en bas de la carte finale (« Film d'animation généré par IA · usage privé ») ; c'est ce qu'on a fait ici, à figer dans le code.
- Livrer la version web (CRF 24, 34 Mo) par lien ; garder le master (81 Mo).
- Écoute humaine obligatoire : je n'ai pas pu écouter le film, seulement transcrire et mesurer.
