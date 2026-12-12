# Pipeline film (2026-12-12)

Fait constaté, pas encore dans `brain/` :

- Branche `cursor/film-pipeline-94a4` depuis `main` `542a3de` (PR #32 mergée). Ne pas merger depuis l’agent.
- Vidéo par défaut : fal `fal-ai/bytedance/seedance/v1/pro/fast/image-to-video`, 720p, clips 10 s. Repli `alibaba/happy-wan/image-to-video`. Surcharge : `VIDEO_MODEL`, `VIDEO_FALLBACK_MODEL`, `VIDEO_CLIP_SECONDS`, `VIDEO_RESOLUTION`.
- Plans : Nano Banana Pro edit, recadrages de visages + photo entière (même identité que l’affiche). Mode `PREVIEW_IMAGE_PROVIDER=mock` : pas d’appel payant.
- Voix : `ELEVENLABS_MODEL` défaut `eleven_v3`, `ELEVENLABS_VOICE_ID` (aucune voix hardcodée), `ELEVENLABS_STABILITY` / `SIMILARITY` / `STYLE` / `SPEED`, langue `fr`, balises audio v3.
- Musique : tapis `public/music/{mood}.mp3` (PD, voir LICENSES.md). ElevenLabs Music seulement si `ELEVENLABS_MUSIC=1`. Pas de sine. Pas de tapis = QA refusée.
- Assemblage : `ffmpeg-static` via `npm run fulfill -- render <id>`. Pas dans la fonction Vercel (timeout, binaire ~80 Mo).
- Voix : un appel ElevenLabs par plan, `previous_text` / `next_text`, fichiers `voice/shot-N.mp3`.
- Scénario : retry LLM puis blocage revue humaine. Le gabarit `fallback-template` n'est jamais livré.
