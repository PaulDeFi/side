# Funnel QA pass (2026-12-12)

PR séparée hors pipeline film : alertes photo (une bannière, flou sur crop ≥128 px), compteur figé couple, 308 hors couple, Qui est qui à un visage, typo française (de/d’, insécables), film pas conte, Fier(e), cadeau raté dédoublonné, FAQ enfant derrière flag, barre iPhone, rétention aperçu 7 jours.

Photos d’aperçu sans commande : `photosDeleteAfter` à la création = 7 jours ; cron quotidien `/api/cron/reminders` (et `/api/cron/photos`) + `npm run fulfill -- purge-photos` via `purgePreviewPhotos`.
