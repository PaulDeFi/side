# 2026-12-11 — QA passe 4 (proposé)

- `/carte-cadeau` exige `token === customerToken` (comparaison en temps constant). Sans token ou token faux : 404. Le lien `/offrir/surprise?t=` et le code du bon ne s'affichent plus sans ça.
- `/merci` et le mail de confirmation du bon incluent `?token=` (acheteur). Le destinataire garde le jeton HMAC cadeau.
- `/merci?id=inconnu` répond 404 (`notFound` + `OrderMissing`).
- Cibles 44×44 : liens « couple » / « enfant » des pages `offrir-a-*`, « Cookies » du bandeau, « Aide » sur commande introuvable.
