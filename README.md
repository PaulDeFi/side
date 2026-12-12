# Side business

Un dépôt pour tester plusieurs idées business les unes après les autres, et garder ce qu'on apprend de chacune.

## Organisation

- `.cursor/` : le harness (agents) et les skills, partagés par tous les projets.
- `ideas/pipeline.md` : les idées à tester, en cours, arrêtées ou gardées.
- `ideas/learnings.md` : les enseignements qui servent d'une idée à l'autre.
- `projects/` : un dossier par idée. Chaque projet a son code, ses contenus et son `README.md`.
- `projects/_template/` : le modèle à copier pour une nouvelle idée.

## Méthode

D'après la newsletter de Tibo, « How to find a $1M SaaS idea » : on réussit environ 10 % du temps, donc on teste plusieurs idées au lieu de tout miser sur une seule.

1. Copier `projects/_template/` vers `projects/<nom-idee>/` et remplir l'hypothèse.
2. Donner 2 semaines maximum à l'idée.
3. À la fin, répondre aux 4 questions :
   - Des gens s'inscrivent-ils sans qu'on les relance ?
   - Reviennent-ils d'eux-mêmes ?
   - Paient-ils sans qu'on insiste ?
   - Reçoit-on au moins des retours ?
4. Oui aux quatre : on continue. Non à l'une d'elles : on arrête et on passe à la suivante, sauf s'il y a une correction évidente.
5. Noter le verdict dans le `README.md` du projet et dans `ideas/pipeline.md`, et les enseignements dans `ideas/learnings.md`.

## Projets

- `projects/notre-conte-de-noel/` : contes de Noël animés personnalisés, site contedenoel.fr. L'appli Next.js se lance depuis ce dossier (`npm run dev`). En cours.
- `projects/geo-instatech/` : visibilité dans les réponses des IA. **Tué le 11 décembre 2026.** Dossier conservé. L'appli n'est plus celle de instatech.fr.
