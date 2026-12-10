# Résumé — prospection locale, 6 au 8 décembre 2026

Paul vend de la visibilité dans les réponses des moteurs d'IA (ChatGPT, Gemini, Claude, Google) à des indépendants. Les métiers visés sont les paysagistes et les micro-crèches. Rien n'est un grand groupe, une franchise ou un réseau.

## 1. Première approche, abandonnée

Le mail ne vendait rien. Il listait les prestations du site, nommait un concurrent du même métier dans la même ville, et demandait comment ils trouvent leurs clients.

Trois versions se sont succédé. La dernière, validée le 6 décembre au soir :

```
Bonjour,

Je vois que vous faites les allées, les terrasses, les clôtures, les pergolas, les spas et les piscines.

Soun Jardin & Services, un de vos concurrents aussi à Ploudalmézeau, propose également ce service.

Comment vous trouvez de nouveaux clients en ce moment ? Du bouche à oreille ou par d'autres moyens ?

Laulan Paul
```

Le retour reçu sur ce mail : lister six prestations sonne comme du scraping, le concurrent nommé sans raison crée de la méfiance, on ne sait pas qui écrit, et « Laulan Paul » fait formulaire. La question finale, elle, était bonne.

## 2. Deuxième approche : un détail vrai, puis l'envoi

Le mail ouvre sur un seul détail vérifié (un chantier, une photo, un avis), dit en une ligne qui est Paul, et pose une question rapide.

Exemple, Garden Concepts à Ploudalmézeau, détail lu sur leur page réalisations :

```
Bonjour Florian,

J'ai vu votre terrasse avec pergola intégrée à Ploudalmézeau sur votre site, très propre.

J'aide les paysagistes du Finistère à recevoir plus de demandes de devis par internet.

Question rapide : aujourd'hui, vos nouveaux chantiers viennent surtout du bouche-à-oreille, ou vous avez d'autres canaux ?

Paul Laulan — Tech Entrepreneur
```

Recherche faite le 6 décembre sur 40 indépendants (38 paysagistes, 2 micro-crèches), en une passe pour limiter le coût. 24 avaient un détail vérifié mot pour mot sur leur site. 16 n'avaient qu'une liste de prestations : pas de mail.

Un skill à part, `.cursor/skills/find-email/SKILL.md`, cherche mieux que `contact@` : mentions légales, gérant dans le registre des entreprises (gratuit), puis Hunter seulement sur le domaine de l'entreprise, avec vérification. Chez ces artisans, `contact@` est souvent la seule boîte. Le gain réel a été le prénom. Deux adresses personnelles ont été trouvées et vérifiées : `christophe@atelier-naudier.fr` et `celine.banchereau@alcea-ecopaysage.fr`. Trois devinettes (`michel@`, `mathieu@`, `julien@`) étaient invalides. Coût Hunter : environ 0,20 $, plus environ 0,10 $ de scraping.

**Envoyés le 7 décembre 2026, 8 h 25–8 h 27 (Londres), depuis `paul.laulan2000@gmail.com`.** 24 mails, un par un, objet « Question rapide pour {entreprise} ». Aucune de ces adresses ni de leurs domaines n'avait déjà reçu un mail (les 15 du 5 décembre étaient d'autres villes). Au soir du 7 décembre : 0 réponse. Avec les 15 du 5 décembre, 39 mails partis, 0 réponse.

Les 24 du 7 décembre et les 16 sans mail sont dans `outreach/2026-12-06.md`. Les 15 du 5 décembre sont listés dans `outreach/plan-instatech.md`.

## 3. Changement de stratégie

Décision du 7 décembre au soir, après le passage distribution (Nevo's Brain, rapport collé dans le chat ; le serveur n'était pas connecté, les URL n'ont pas été revérifiées) :

1. Arrêter l'adresse perso. Envoyer depuis un domaine à part, `instatech.fr`, après chauffe.
2. Donner quelque chose de gratuit dès le premier mail.
3. Ne pas construire de checker automatique tant que personne ne clique. L'audit se fait à la main, dans l'heure, pour voir qui est intéressé.

État du domaine, vérifié le 7 décembre : créé le 28 novembre 2026 chez OVH, MX OVH, SPF correct (`include:mx.ovh.com`), site « Qui est cité » en ligne sur Vercel. DKIM et DMARC absents. Sans ces deux-là, les mails risquent le spam.

Le plan est dans `outreach/plan-instatech.md` : créer `paul@instatech.fr`, activer DKIM, ajouter le DMARC, chauffer trois semaines (5–10, puis 10–20, puis 20–30 mails par jour), puis 5 à 20 prospects par jour, un mail toutes les 3 minutes au moins, mardi–jeudi 8 h–10 h (Paris), et seulement quand l'audit peut partir dans l'heure. La durée et les volumes ne viennent pas de Nevo : ce sont des pratiques de délivrabilité.

## 4. Le mail retenu le 8 décembre

Paul a fixé le texte. Le skill `.cursor/skills/outreach/SKILL.md` le reprend, avec deux corrections (« proposer », « entreprise ») et le lien pré-rempli avec le domaine du prospect :

```
Objet : Ce que ChatGPT répond sur {Entreprise}

Bonjour {prénom},

Je m'appelle Paul. Je n'ai rien à vous vendre et je ne demande rien en retour.

La seule chose que je fais, c'est proposer un checker de site internet pour voir comment votre entreprise apparaît sur ChatGPT, Claude et Google. Si ça vous intéresse, vous pouvez simplement le tester ici : https://www.instatech.fr/check?site={domaine}

C'est totalement gratuit.

Si ce mail vous dérange, dites-le-moi et je ne vous écrirai plus jamais.

Paul Laulan
```

Une réponse qui demande plus déclenche `.cursor/skills/audit-express/SKILL.md` : ChatGPT, Gemini et Perplexity interrogés comme un client, deux fois chacun, plus une variante, un seul écart face à une URL citée, une correction, et la réponse prête à copier. Paul l'envoie lui-même. « Stop » ou une plainte : plus aucun mail.

## 5. Blocage avant le premier envoi

Le mail promet de voir comment l'entreprise apparaît sur ChatGPT, Claude et Google. La page en ligne, `https://www.instatech.fr/check`, ne fait pas ça. Elle demande « Est-ce que les IA peuvent lire ce site ? », mesure si le HTML est lisible, affiche « Le score est un exemple », et ne demande pas d'email. Le skill interdit d'envoyer tant que la page ne tient pas la promesse.

Deux options laissées ouvertes : faire dire à la page ce que le mail promet (qui est cité, puis l'audit complet contre l'email), ou réécrire le mail pour ne promettre que la lisibilité technique.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `.cursor/skills/local-prospects/SKILL.md` | Trouver un indépendant |
| `.cursor/skills/find-email/SKILL.md` | Meilleure adresse et prénom du gérant |
| `.cursor/skills/outreach/SKILL.md` | Le mail du 8 décembre, avec le blocage |
| `.cursor/skills/audit-express/SKILL.md` | L'audit manuel dans l'heure |
| `.cursor/agents/outreach.md` | L'agent qui enchaîne les trois, et n'envoie pas |
| `outreach/2026-12-06.md` | Les 24 mails partis le 7 décembre |
| `outreach/plan-instatech.md` | Domaine, chauffe, règles, exclusions |

## À faire, côté Paul

1. Créer `paul@instatech.fr`, activer DKIM, ajouter le DMARC (texte dans le plan).
2. Brancher un outil de chauffe. Premiers prospects vers le 28 décembre.
3. Trancher le décalage entre le mail et la page `/check`.
4. Ne plus écrire aux 39 adresses déjà contactées, listées dans le plan.
