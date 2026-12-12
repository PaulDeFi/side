# Notre Conte de Noël — design

Flavor : **Monzoo** ([flavors.design/f/monzoo](https://flavors.design/f/monzoo)).

Pourquoi : papier blanc, encre navy `#091723`, titres Fraunces 600, texte Nunito Sans, rayons 32px, dalles photo 64px, pastilles. Le corail Monzoo `#ff4f40` est remappé en rouge Noël `#b3202a` (6,65:1 sur blanc, AA) pour le cadre inset et les CTA — pas le `#c8102e` de Joshua.

Tokens light (registry `https://flavors.design/r/monzoo.json`) :

- background `#ffffff` · card/muted `#f2f8f3` · border `#e4e4e7`
- foreground `#091723` · muted-foreground `#6b747b`
- primary/accent/ring `#b3202a` (à la place de `#ff4f40` et de `#c8102e`)
- radius 32px · titres Fraunces 500–700 · texte Nunito Sans 400–800

Mise en page : cadre rouge inset sur navy, filet or, grande carte blanche, nav dans la carte, hero 2 colonnes, carrousel hors carte, beaucoup d'espace. Pas de second bouton d'accent.

Illustrations 3D : `public/illustrations/manifest.json` (branche `assets/funnel-illustrations`). Tant qu'un fichier manque, le carrousel reprend `public/stills/` et le questionnaire n'affiche pas d'image cassée.
