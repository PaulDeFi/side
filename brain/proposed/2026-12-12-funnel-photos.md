# Photos du funnel, comme Joshua (parcours, pas les textes)

- 2026-12-12 : une photo par personnage, nom visible, grande zone, aperçu immédiat, centrage visage (`object-center`), changer la photo, conseils visuels Léa, HEIC iPhone → JPEG.
- Exemple réel avant/après : `/examples/example-lea-photo.jpg` et `example-lea-3d.jpg`. Plus de cases vides « Votre photo / Personnage 3D ».
- État dans `draft.photos` et `draft.photoFaces` (localStorage). Revenir en arrière conserve les fichiers.
- 2026-12-12 (suite spec QA) : rien n'est envoyé au serveur avant la case de consentement. Compression canvas 2000 px JPEG, 25 Mo max, HEIC via heic2any (client) ou sharp (serveur). Miniatures persistées, Changer / Retirer. Plusieurs photos, visages via FaceDetector + variance de Laplace, étape `photo-qui`. Trois pastilles cadenas. Erreur précise, pas « Un souci de notre côté ». CTA : « Choisir des photos » puis « Continuer sans photo » en lien.
