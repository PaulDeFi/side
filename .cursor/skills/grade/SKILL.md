---
name: grade
description: >-
  Scores an outreach draft or a GEO audit pass or fail against the cases in
  evals/. Use when a mail or an audit is ready to show, when a skill changed,
  or when a correction should become a test. Does not send and does not edit
  the cases or the grader.
---

# Note

Une note dit si un changement a amélioré le travail. Le sentiment ne suffit pas.

Deux grilles : `evals/outreach/grader.md` pour un premier mail, `evals/audit/grader.md` pour un audit. Chaque question est PASS ou FAIL, avec une phrase. Pas de note sur 5. Le score d'un passage est la part de questions passées. En cas de doute, c'est un FAIL.

Le juge est un autre modèle que celui qui a écrit. Il lit `brain/taste.md` et rend : envoyer, corriger, ou recommencer. Il cite la ligne et la règle. Il ne réécrit pas. Nettoyer un audit déjà écrit reste le travail de l'agent `audit-reviewer`.

## Passer les cas

1. Lire les trente derniers passages de ce travail s'ils existent. Noter PASS ou FAIL et la phrase de l'échec. Les échecs qui reviennent deviennent les questions du grader.
2. Lancer le skill sur chaque dossier de `evals/<nom>/cases/`. Un cas : `input.md`, `great.md`, `notes.md`. Au moins un tiers de cas difficiles. Cinq cas dans `evals/<nom>/held-out/` ne servent pas à régler le skill.
3. Écrire le tableau dans `evals/<nom>/results/AAAA-MM-JJ.md` : score, coût, durée. Nommer les trois pires cas.
4. Changer une seule chose dans le skill. Relancer. Garder le changement si le score monte, l'annuler sinon. Une ligne dans `evals/<nom>/log.md`.
5. Ne jamais modifier les cas ni le grader pendant cette boucle. Sinon le test devient plus facile à la place du skill.

Le taux ne veut rien dire sous vingt cas réels. Le dire, et ne pas viser 95 % avant. Chaque correction de Paul sur un vrai mail ou un vrai audit ajoute un cas. Tous les quelques réglages, passer une fois les cas tenus à part.

Aujourd'hui, `evals/outreach/cases/` a le mail rejeté du 7 décembre 2026 et le texte approuvé. `evals/audit/cases/` est vide : le prochain audit corrigé en est le premier cas.
