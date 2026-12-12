# Notre Conte de Noël — design

Flavor : **Monzoo** ([flavors.design/f/monzoo](https://flavors.design/f/monzoo)).

Pourquoi : papier blanc, encre navy `#091723`, titres Onest 800 à tracking 0, rayons 32px, dalles photo 64px, pastilles. Le corail Monzoo `#ff4f40` est remappé en **vert sapin** `#1b4d36` pour le cadre, les CTA, le bandeau et la barre de progression (AA sur blanc, distinct de Joshua). Touche de rouge `#c8102e` et doré `#c9a227` en accents.

Tokens light (registry `https://flavors.design/r/monzoo.json`) :

- background `#ffffff` · card/muted `#f2f8f3` · border `#e4e4e7`
- foreground `#091723` · muted-foreground `#6b747b`
- primary/ring/frame `#1b4d36` · holly `#c8102e` · gold `#c9a227`
- radius 32px · font Onest 400–800

Mise en page : cadre vert sapin + liseré doré, grande carte blanche, nav dans la carte, hero 2 colonnes avec image fixe (pas de film de démo), carrousel hors carte, trois paires photo → personnage, beaucoup d'espace. Pas de second bouton d'accent.

Illustrations 3D : `public/illustrations/manifest.json` (branche `assets/funnel-illustrations`). Tant qu'un fichier manque, le carrousel reprend `public/stills/` et le questionnaire n'affiche pas d'image cassée.

Vignettes du questionnaire : `src=/funnel/<étape>/<option>.webp`, inventaire dans `public/funnel/manifest.json`. Repli : initiale sur fond muted, pas d'image cassée.
