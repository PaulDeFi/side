# 2026-12-12 — Skill film + mail de confirmation

Pas un fait InstaTech.

- Skill de production copié tel quel dans `.cursor/skills/film-de-noel/` et `projects/notre-conte-de-noel/docs/skills/film-de-noel/`.
- Mail de confirmation après paiement Stripe : commande reçue, film sous 24 h, retouche gratuite avec réponse à l'e-mail ou `paul@instatech.fr` + `/aide`. Échec Resend silencieux.
- Repli SMTP nodemailer (OVH `pro3.mail.ovh.net:587`) si Resend manque, mot de passe `INSTATECH_SMTP_PASSWORD` déjà sur Vercel.
