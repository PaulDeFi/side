# Firefox CI : détection de visages MediaPipe

**Statut :** ouvert. Playwright `faces-firefox` est en `test.fixme` sous `CI=true`.

## Symptôme

Sur GitHub Actions, Firefox headless n’a pas WebGL2 :

`Creating a context with WebGL 2 failed: UNKNOWN: emscripten_webgl_create_context() returned error 0`

Une photo de groupe à 3 visages ne produit qu’un cadre (`photo-face-0`). WebKit (iPhone) et Chromium passent.

## Ce qui a été tenté (QA 9c, PR #28)

- WASM et JS auto-hébergés (`public/mediapipe/wasm/`), pas de CDN.
- `FaceDetector.createFromOptions` avec `baseOptions.delegate: "CPU"` dès le premier chargement (constante `MEDIAPIPE_DELEGATE`, pas un repli GPU).
- Image ramenée à ~1024 px, tuiles pour photo large, `minDetectionConfidence: 0.35`.
- Prefs Firefox `webgl.force-enabled` / `webgl.enable-webgl2`, `LIBGL_ALWAYS_SOFTWARE=1`.

Le graphe WASM MediaPipe crée quand même un contexte WebGL2 pour le prétraitement d’image. `delegate: "CPU"` ne change que le backend TFLite (XNNPACK). Sans WebGL2, `detect()` rend 0 ou 1 visage.

## Piste

Relancer `faces-firefox` quand l’image Ubuntu de CI exposera WebGL2 (SwiftShader / Mesa) à Firefox headless, ou quand MediaPipe proposera un pipeline image 100 % CPU.
