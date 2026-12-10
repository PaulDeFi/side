# Plan d'envoi depuis instatech.fr

Les prochains mails partent de `paul@instatech.fr`, plus jamais de `paul.laulan2000@gmail.com`. Le mail envoie vers le checker gratuit `https://www.instatech.fr/check?site={domaine}` (`.cursor/skills/outreach/SKILL.md`). Une réponse qui demande plus reçoit l'audit fait à la main dans l'heure (`.cursor/skills/audit-express/SKILL.md`).

Avant le premier envoi, la page `/check` demande l'e-mail et dit que Paul envoie l'audit : comment l'entreprise apparaît sur ChatGPT, Claude et Google, et si le site se laisse lire. Elle n'affiche pas de score d'exemple.

## Pourquoi

Le 5 et le 7 décembre : 39 mails depuis l'adresse perso, 0 réponse au soir du 7. Ils ne donnaient rien et partaient d'une adresse Gmail perso, les 24 du 7 en deux minutes.

Le passage distribution du 7 décembre (Nevo's Brain) retient : un domaine utilisé seulement pour ces mails, chauffé avant le premier envoi, un ton qui ne vend pas, et une phrase pour ne plus recevoir de mail. Il cite « Outbound-to-Inbound Cold Outreach » et « How Postiz reached $20K MRR » (domaine à part pour ne pas griller le principal). Les URL de ces passages n'ont pas été revérifiées dans cette session : le serveur `nevos-brain` n'était pas connecté.

La durée de chauffe et les volumes ci-dessous ne viennent pas du brain. Ce sont des pratiques courantes de délivrabilité, à ajuster.

## État du domaine (vérifié le 7 décembre 2026)

| Élément | État |
| --- | --- |
| Création | 28 novembre 2026, chez OVH |
| MX | OVH (`mx1/mx2/mx3.mail.ovh.net`) |
| SPF | `v=spf1 include:mx.ovh.com -all` |
| DKIM | aucun trouvé (sélecteurs OVH courants testés) |
| DMARC | absent |
| Site | `https://www.instatech.fr`, « Qui est cité », sur Vercel |

## 1. Mise en place (avant le jour 1)

1. Créer la boîte `paul@instatech.fr` dans l'espace OVH, nom affiché « Paul Laulan ».
2. Activer DKIM dans OVH (Emails > le domaine > DKIM), puis vérifier que la clé répond en DNS.
3. Ajouter le DMARC : `_dmarc.instatech.fr TXT "v=DMARC1; p=none; rua=mailto:paul@instatech.fr"`.
4. Le SPF reste tel quel tant que l'envoi passe par OVH. Un outil de chauffe qui envoie par ses propres serveurs doit y être ajouté.
5. Signature texte : `Paul Laulan`. Pas de logo.
6. La page `/check` demande l'e-mail. Paul envoie ensuite l'audit complet : les réponses des moteurs, et si le site se laisse lire.

## 2. Chauffe (3 semaines au moins)

| Semaine | Mails par jour | Contenu |
| --- | --- | --- |
| 1 | 5 à 10 | Échanges réels : amis, adresses à toi, outil de chauffe. Des réponses, des mails sortis des spams. |
| 2 | 10 à 20 | Pareil, plus de conversations avec réponses. |
| 3 | 20 à 30 | Pareil. Test mail-tester.com : 9/10 au moins. Un mail test vers Gmail et Outlook arrive en boîte principale. |
| 4 | 5 prospects par jour, puis jusqu'à 20 | La chauffe continue en parallèle. |

Un outil de chauffe (Lemwarm, Mailreach, Instantly) connecté à la boîte fait les semaines 1 à 3 tout seul. Il tourne toute la campagne.

## 3. Règles d'envoi

- Un mail à la fois, au moins 3 minutes entre deux. Jamais un lot en deux minutes.
- Mardi, mercredi, jeudi, entre 8 h et 10 h, heure de Paris, et seulement quand Paul peut livrer l'audit dans l'heure.
- Texte brut. Un seul lien, vers `instatech.fr/check`. Pas d'image, pas de pixel de suivi.
- La phrase de sortie dans chaque mail.

## 4. Arrêts

- Taux de rebond au-dessus de 3 % sur une journée : stop, et l'adresse passe par `find-email` avant tout nouvel envoi.
- Une plainte spam ou un mail énervé : stop la journée, on relit le mail.
- mail-tester sous 9/10 : pas d'envoi.

## 5. Exclusions

Aucun premier mail à ces adresses ni à leur domaine (domaine perso seulement, pas gmail ou hotmail).

Contactés le 5 décembre 2026 depuis l'adresse perso : contact@laplumeetlesecateur.com, adrien.c@ar-paysage.com, contact@popup-creche.fr, contact@les-ty-loups.fr, contact@gesbert-paysage.fr, contact@lecycledujardin.fr, equipe@lesarroseurs.fr, antoine.dereux@laposte.net, atelierdesp@gmail.com, contact@lefevrepaysage.com, coupdepouce.rennes@gmail.com, lesptitsloulou@gmail.com, mclacabaneareves@gmail.com, contact@creche-brindille.fr, contact@creche-marins-deau-douce.com.

Contactés le 7 décembre 2026 depuis l'adresse perso : les 24 adresses de `outreach/2026-12-06.md`.

Ont demandé à ne plus recevoir de mail : aucun pour l'instant.
