# 2026-12-11 — QA passe 3 (proposé)

- Un `id` de commande n'est lu que s'il est un UUID. Sinon les pages `/merci`, `/apercu`, `/offre`, `/offrir/surprise`, `/carte-cadeau`, `/film/[id]`, `/commande/[id]/scenario` répondent 404 « Commande introuvable » (accueil + aide). Les `/api` répondent 400/404 générique, sans message SQL.
- `/offrir/surprise` exige un jeton HMAC destinataire (`signGiftAccess`), distinct du `customerToken` et du jeton film. Sans ce jeton : 404. « Lancer le film » passe par le jeton film, pas le `customerToken`.
- Cibles 44 px : footer CGV, Cookies, couple, enfant ; e-mail de `/aide` ; cases de `/bon-cadeau`.
