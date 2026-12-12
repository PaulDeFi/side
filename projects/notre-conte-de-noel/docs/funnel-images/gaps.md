# Options du code sans image dédiée

Source : `funnelOptionManifest()` vs fichiers dans `public/funnel/`.
Repli affiché : `/funnel/shared/autre.webp` si l'option est `autre`, sinon `/funnel/shared/surprise.webp`, puis l'initiale si ce fichier manque.

Lot 2 (vignettes des sous-étapes) : lieu-detail, histoire-detail, present-detail, rire-detail, univers, et `shared/autre.webp`. Ces étapes n'ont plus de trou côté fichier de base.

Non illustré volontairement dans le plan (saisie / chips texte) : apparence cheveux/yeux/détail, races et pelages, « Personne d'autre ».

## Variantes `--<contexte>` à produire

Quatre options n'existent qu'en dessin couple adulte, mais elles s'affichent aussi pour un enfant, des parents ou des grands-parents. Le code cherche `/funnel/<étape>/<option>--<contexte>.webp` (destinataire puis groupe : `enfant`, `parent`, `grands-parents`) puis retombe sur le fichier de base.

Fichiers encore absents (12) :

- `histoire-detail/son-rire--enfant.webp`
- `histoire-detail/son-rire--parent.webp`
- `histoire-detail/son-rire--grands-parents.webp`
- `histoire-detail/son-regard--enfant.webp`
- `histoire-detail/son-regard--parent.webp`
- `histoire-detail/son-regard--grands-parents.webp`
- `histoire-detail/imprevu--enfant.webp`
- `histoire-detail/imprevu--parent.webp`
- `histoire-detail/imprevu--grands-parents.webp`
- `present-detail/soirees-jeux--enfant.webp`
- `present-detail/soirees-jeux--parent.webp`
- `present-detail/soirees-jeux--grands-parents.webp`

On peut aussi poser un fichier au destinataire exact (`--enfants`, `--maman`, `--papa`, `--petit-enfant`, `--grands-parents`) : il est pris en premier s'il existe.

## apparence-1 / apparence-2 (22 chacune)

blonds, bruns, chatains, roux, gris, blancs, noirs, boucles, raides, courts, longs, rases, marron, verts, bleus, noisette, lunettes, barbe, moustache, taches-de-rousseur, grande-silhouette, petite-silhouette

## autres (19)

personne-dautre, labrador, golden, berger, caniche, bouledogue, europeen, siamois, roux, persan, je-ne-sais-plus, noir, blanc, brun, gris, tachete, tricolore, long-poil, poil-ras
