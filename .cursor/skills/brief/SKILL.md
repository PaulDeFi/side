---
name: brief
description: >-
  Turns a one-line request into a one-page brief before any non-trivial work
  in this repo: a prospect, an email, an audit, or a code change. Use when
  the ask is vague, when handing work to another agent, or when a previous
  result missed. Does not do the job itself.
---

# Brief

Un résultat moyen vient souvent d'une ligne. Écris le brief, montre-le, et pose jusqu'à cinq questions avant de commencer. Pour un gros morceau, le plan s'arrête là tant que Paul ne l'a pas accepté.

```
But : [ce qu'on veut, et pourquoi]
Contexte : [pour qui, ce qui existe, fichiers à lire]
Fini : [le livrable, le format, la longueur]
Éviter : [ce qui a déjà été rejeté]
Vérifier : [comment tester avant de montrer]
Avant de commencer, pose-moi jusqu'à cinq questions.
```

Exemple, un audit express :

```
But : Préparer l'audit promis à un prospect qui a répondu oui, pour que Paul réponde dans l'heure.
Contexte : Sa fiche dans projects/geo-instatech/outreach/. Lire brain/voice.md et .cursor/skills/audit-express/SKILL.md.
Fini : projects/geo-instatech/audits/<slug>.md plus le brouillon de réponse. Pas d'envoi.
Éviter : « plus de demandes de devis », « Tech Entrepreneur », un score d'exemple.
Vérifier : chaque « cité » vient d'un passage de cette heure. Pas « invisible » si un moteur a cité.
Avant de commencer, pose-moi jusqu'à cinq questions.
```

Le plus utile sous « Éviter » est ce qui a déjà échoué. Après le plan, demande ce que l'agent ferait si le travail était le sien, et ce qui manque.

Si le résultat rate, corrige le brief et relance. Le brief corrigé reste. Ceux qui reviennent deviennent un skill, pas un nouveau paragraphe de chat.

Les briefs réutilisés vont dans `briefs/`.
