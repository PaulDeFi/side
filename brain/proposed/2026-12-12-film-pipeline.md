# Pipeline film (2026-12-12)

Fait constaté, pas encore dans `brain/` :

- Branche `cursor/film-pipeline-94a4` depuis `main` `542a3de` (PR #32 mergée). Ne pas merger depuis l’agent.
- Vidéo par défaut : fal `fal-ai/bytedance/seedance/v1/pro/fast/image-to-video`, 720p, clips 10 s. Repli `alibaba/happy-wan/image-to-video`. Surcharge : `VIDEO_MODEL`, `VIDEO_FALLBACK_MODEL`, `VIDEO_CLIP_SECONDS`, `VIDEO_RESOLUTION`.
- Plans : Nano Banana Pro edit, recadrages de visages + photo entière (même identité que l’affiche). Mode `PREVIEW_IMAGE_PROVIDER=mock` : pas d’appel payant.
- Voix : `ELEVENLABS_MODEL` défaut `eleven_v3`, `ELEVENLABS_VOICE_ID` (aucune voix hardcodée), `ELEVENLABS_STABILITY` / `SIMILARITY` / `STYLE` / `SPEED`, langue `fr`, balises audio v3.
- Musique : ElevenLabs Music si clé, sinon tapis `public/music/{mood}.*` ou sine royalty-free. Ducking + loudnorm -16 LUFS.
- Scénario : brief de ton + slots (hook, names, personal, humour, peak, ending) + budget de mots. Uniquement les réponses du parcours.
- Livraison bloquée si les contrôles qualité échouent (durée, loudness, silences, plans).
