# iPhone prod (2026-12-12)

Fait constaté, pas encore dans `brain/` :

- Passe iPhone prod sur `main` `91b149a`. PR `cursor/iphone-prod-94a4`, ne pas merger depuis l’agent.
- Point 1 (vidéo Paul) : ce n’est pas « Qui est qui ». Étape souvenir : « Qui était là ? » puis, page suivante, « Que s’est-il passé ? » (plat brûlé, verre, retard, cadeau raté, Autre, Je ne sais plus) + Continuer. Couple : pas d’enfants / grands-parents / toute la famille.
- Upsells (livre, chanson, Options checkout) et destinataires hors couple : flags `NEXT_PUBLIC_SHOW_UPSELLS` / `NEXT_PUBLIC_SHOW_ALL_RECIPIENTS`, défaut off. Ne pas supprimer le code.
- Ressemblance : crop visage ≥ 512 px, Nano Banana Pro (`gemini-3-pro-image-preview`, repli `fal-ai/nano-banana-pro/edit`). Coût ~0,15 USD / image. Ne pas changer `MAX_PREVIEW_COST_USD` ni `PREVIEW_AI_MAX_PER_IP`. Un couple (2 portraits + affiche) ≈ 0,45 USD : le coupe-circuit compare une image à la fois.
- Hero : composant vidéo autoplay muet + poster. Fichiers `hero-16x9.mp4` et `hero-9x16.mp4` à fournir. Ne pas toucher « pas encore un film client ».
