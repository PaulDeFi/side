# Faits

Chaque ligne est vraie dans un fichier du dépôt. Si ce fichier change, cette ligne change avec la date.

- 2026-11-28 : `instatech.fr` créé chez OVH. Source : `projects/geo-instatech/outreach/plan-instatech.md`, vérifié le 2026-12-07.
- 2026-12-07 : SPF présent (`v=spf1 include:mx.ovh.com -all`). DKIM introuvable. DMARC absent. Site sur Vercel. Même source.
- 2026-12-05 et 2026-12-07 : 39 mails depuis `paul.laulan2000@gmail.com`, 0 réponse au soir du 7. Les 24 du 7 sont partis en deux minutes (8 h 25–8 h 27, heure de Londres). Même source, et `projects/geo-instatech/outreach/2026-12-06.md`.
- Ces adresses ne reçoivent plus de premier mail. La liste est dans `projects/geo-instatech/outreach/plan-instatech.md`. Personne n'a encore demandé l'arrêt.
- Le checker est `https://www.instatech.fr/check?site={domaine}`, sans `https://` ni `www.` dans le paramètre.
- Tant que `/check` ne demande pas l'e-mail, ou tant qu'elle affiche un score d'exemple, aucun mail ne part. Source : `.cursor/skills/outreach/SKILL.md`.
