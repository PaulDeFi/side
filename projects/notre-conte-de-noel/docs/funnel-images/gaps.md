# Options du code sans image dédiée

Source : `funnelOptionManifest()` vs fichiers dans `public/funnel/`.
Repli affiché : `/funnel/shared/autre.webp` si l'option est `autre`, sinon `/funnel/shared/surprise.webp`, puis l'initiale si ce fichier manque.

Lot 2 (vignettes des sous-étapes) : lieu-detail, histoire-detail, present-detail, rire-detail, univers, et `shared/autre.webp`. Ces étapes n'ont plus de trou côté fichier de base.

Lot 3 (variantes famille) : les 12 fichiers `/funnel/<étape>/<option>--<groupe>.webp` sont en place (`enfant`, `parent`, `grands-parents`) pour `son-rire`, `son-regard`, `imprevu` et `soirees-jeux`. Le lookup prend le destinataire d'abord (`--enfants`, `--maman`, …), puis le groupe, puis le fichier de base. Aucune variante de groupe ne manque.

Non illustré volontairement dans le plan (saisie / chips texte) : apparence cheveux/yeux/détail, races et pelages, « Personne d'autre ».

## apparence-1 / apparence-2 (22 chacune)

blonds, bruns, chatains, roux, gris, blancs, noirs, boucles, raides, courts, longs, rases, marron, verts, bleus, noisette, lunettes, barbe, moustache, taches-de-rousseur, grande-silhouette, petite-silhouette

## autres (19)

personne-dautre, labrador, golden, berger, caniche, bouledogue, europeen, siamois, roux, persan, je-ne-sais-plus, noir, blanc, brun, gris, tachete, tricolore, long-poil, poil-ras
