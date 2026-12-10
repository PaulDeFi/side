---
name: outreach
description: >-
  Writes a first email to one independent local business. Says Paul sells
  nothing, offers the free checker on instatech.fr pre-filled with their
  site, and always gives a line to stop all future email. Sent from
  paul@instatech.fr only. Use when drafting outreach. Does not send.
---

# Prise de contact

Tu pars de la fiche de `.cursor/skills/local-prospects/SKILL.md` (nom, site) et de l'adresse choisie par `.cursor/skills/find-email/SKILL.md`.

Tu n'envoies rien. L'envoi suit `projects/geo-instatech/outreach/plan-instatech.md` : depuis `paul@instatech.fr` seulement, jamais depuis l'adresse perso.

**Blocage.** Le mail promet un audit gratuit sur la façon dont l'entreprise apparaît sur ChatGPT, Claude et Google. La page `https://www.instatech.fr/check` doit demander l'e-mail et dire que Paul envoie cet audit, plus le contrôle de lecture du site. Tant que la page ne demande pas l'e-mail, ou qu'elle affiche « Le score est un exemple » ou « Est-ce que les IA peuvent lire ce site ? » comme promesse, aucun mail ne part. Tu le signales à l'utilisateur.

## Le mail

Le texte ne change pas d'un prospect à l'autre, sauf l'entreprise, le prénom et le lien. Le lien est pré-rempli avec leur domaine, sans `https://` ni `www.` : `https://www.instatech.fr/check?site={domaine}`. Pas d'image, pas de pièce jointe, un seul lien.

```
Objet : Ce que ChatGPT répond sur {Entreprise}

Bonjour {prénom ou rien},

Je m'appelle Paul. Je n'ai rien à vous vendre et je ne demande rien en retour.

La seule chose que je fais, c'est proposer un checker de site internet pour voir comment votre entreprise apparaît sur ChatGPT, Claude et Google. Si ça vous intéresse, vous pouvez simplement le tester ici : https://www.instatech.fr/check?site={domaine}

C'est totalement gratuit.

Si ce mail vous dérange, dites-le-moi et je ne vous écrirai plus jamais.

Paul Laulan
```

Le prénom vient du site ou du registre (`find-email`). Sinon « Bonjour, ».

Tu montres le mail, l'adresse et le lien. Tu n'envoies que si l'utilisateur, dans ce message, dit d'envoyer.

## Suite

- Une réponse qui demande plus, ou une question sur le résultat : `.cursor/skills/audit-express/SKILL.md`, dans l'heure.
- « Non », « stop », « ne plus écrire », ou une plainte : l'adresse et le domaine vont dans la liste d'exclusion de `projects/geo-instatech/outreach/plan-instatech.md`. Plus aucun mail, ni relance.
- Pas de réponse : pas de relance automatique. Une seule relance, sept jours après, si l'utilisateur la demande.
- Une adresse déjà présente dans un fichier `projects/geo-instatech/outreach/` ne reçoit pas de premier mail.
