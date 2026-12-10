# Zyfai — référence « avant » GEO

Relevée le 30 novembre 2026 vers 23 h 30 UTC, avant tout correctif de [fixes.md](../fixes.md). Les réponses brutes sont dans `raw/`. Pour l'« après », relancer exactement les mêmes requêtes sur une fenêtre de même longueur.

## 1. Présence dans les réponses des IA

Référence : `../answers.json` et `../claude-answers.json` (30 novembre 2026).

## 2. Lecture des pages par les robots IA

Pas de référence. Les logs Vercel n'ont pas été relevés. Brancher un log drain avant le premier déploiement, sinon ce niveau n'aura pas d'« avant ».

État sans JS (`words`, user agent `Claude-User`) :

| URL | Mots |
| --- | --- |
| `/` | 1513 |
| `/performance-detail` | 5 |
| `/performance` | 8 |
| `/metrics` | 8 |
| `/builders` | 8 |
| `/vault` | 8 |
| `/agent` | 13 |
| `/about` | 7 |
| `/contact` | 8 |
| `/opportunities` | 9 (en `noindex`) |
| `/compare/yield-xyz` | 236 |
| `/compare/yearn` | 5 (page absente) |
| `/links` | 128 |
| `https://agents.zyf.ai/` | 8 |

Autres constats :
- Le blog déclare un canonical sur l'apex (`https://zyf.ai/blog/sdk`).
- Le sitemap du blog contient 43 URL sans www.
- `zyfai.mintlify.app` répond 200 au lieu de faire un 301.
- `zyfaionepager.xyz` n'envoie pas d'en-tête `X-Robots-Tag`.
- La phrase « We cover gas for Yield Agent transactions. » apparaît deux fois sur la home (texte et JSON-LD).

## 3. Trafic et conversions

### GA4 (propriété `zyfai`, 505912246), du 3 au 30 novembre 2026

Aucun événement clé n'est configuré dans GA4 : la colonne `keyEvents` vaut 0 partout. Les conversions se mesurent dans PostHog.

| Hôte | Sessions | Utilisateurs | Sessions engagées |
| --- | --- | --- | --- |
| www.zyf.ai | 11 045 | 4 862 | 7 107 |
| docs.zyf.ai | 896 | 688 | 262 |
| risk.zyf.ai | 756 | 369 | 484 |
| zyfai.mintlify.app | 99 | 98 | 4 |
| zyf.ai (apex) | 10 | 9 | 7 |

| Canal | Sessions | Utilisateurs |
| --- | --- | --- |
| Direct | 8 586 | 4 668 |
| Organic Search | 1 896 | 441 |
| Organic Social | 1 083 | 337 |
| Referral | 998 | 396 |
| Unassigned | 278 | 184 |
| AI Assistant | 59 | 23 |

Le canal AI Assistant ne compte que `chatgpt.com`. Aucune session de Perplexity, Gemini, Claude ou Copilot.

Pages d'arrivée de chatgpt.com :

| Page | Sessions |
| --- | --- |
| `/` | 26 |
| `/staking` | 12 |
| `(not set)` | 9 |
| `/performance` | 3 |
| `/docs/product/execution/8004` | 3 |
| `/opportunities/base/usdc` | 2 |
| Autres | 1 chacune |

Sessions en Direct par page d'arrivée corrigée :

| Page | Sessions |
| --- | --- |
| `/opportunities` | 49 |
| `/contact` | 45 |
| `/about` | 34 |
| `/performance-detail` | 29 |
| `/agent` | 15 |
| `/vault` | 15 |
| `/performance` | 13 |
| `/metrics` | 9 |
| `/compare/aave` | 7 |
| `/compare/harvest` | 6 |
| `/builders` | 4 |
| `/compare/morpho` | 4 |
| `/compare/yield-xyz` | 3 |

Le détail des autres canaux est dans `raw/ga4-*.json`, rapport 3.

### PostHog (« Default project », 240313), 28 jours jusqu'au 30 novembre 2026 23 h 10 UTC

Requêtes SQL brutes sans filtre des comptes de test, sur `$pageview` et `$host = 'www.zyf.ai'`. Les relancer avec les mêmes filtres.

- Total : 41 710 pages vues et 4 863 visiteurs.
- Référent IA (`$referring_domain` correspond à `chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|claude\.ai|copilot\.microsoft\.com`, ou `utm_source = chatgpt.com`) : 71 pages vues et 24 visiteurs, tous venant de ChatGPT.
- Parmi ces 24 visiteurs : 5 ont un `wallet_connected` et 1 a un `deposit_succeeded` sur la fenêtre.

Pages vues avec `$referring_domain = '$direct'` :

| Page | Pages vues en direct | Visiteurs en direct | Total pages vues |
| --- | --- | --- | --- |
| `/opportunities` | 1350 | 343 | 1889 |
| `/performance-detail` | 141 | 82 | 203 |
| `/performance` | 133 | 60 | 138 |
| `/vault` | 126 | 87 | 137 |
| `/contact` | 62 | 53 | 83 |
| `/about` | 52 | 38 | 70 |
| `/agent` | 35 | 24 | 46 |
| `/builders` | 20 | 14 | 26 |
| `/metrics` | 20 | 12 | 25 |
| `/compare/morpho` | 13 | 10 | 15 |
| `/compare/yield-xyz` | 12 | 9 | 13 |

## 4. Recherche classique

### Search Console `sc-domain:zyf.ai`, du 1er au 28 novembre 2026, web

- Totaux : 453 clics, 6 375 impressions, CTR de 7,1 %, position moyenne de 6,0.
- `sc-domain:docs.zyf.ai` : 5 clics, 542 impressions, position moyenne de 7,8.
- Pages en apex `https://zyf.ai/...` : 17 pages, 1 clic, 100 impressions.

| Page | Clics | Impressions | Position |
| --- | --- | --- | --- |
| `/` | 424 | 3586 | 4,3 |
| `/compare/upshift` | 0 | 1271 | 7,4 |
| `/compare` | 1 | 343 | 5,7 |
| `/blog/zyfai-august-protocol-report` | 2 | 357 | 5,1 |
| `/vault` | 4 | 154 | 5,1 |
| `/performance` | 0 | 96 | 3,3 |
| `/compare/lagoon` | 0 | 86 | 7,3 |
| `/performance-detail` | 1 | 74 | 4,8 |
| `/about` | 1 | 71 | 4,4 |
| `/compare/yield-xyz` | 0 | 31 | 8,3 |
| `/compare/harvest` | 0 | 31 | 5,8 |
| `https://agents.zyf.ai/` | 0 | 27 | 6,3 |
| `/compare/morpho` | 1 | 15 | 7,3 |

Requêtes hors marque :

| Requête | Clics | Impressions | Position |
| --- | --- | --- | --- |
| upshift finance alternatives | 0 | 1258 | 6,8 |
| upshift vs morpho for stablecoin yield | 0 | 44 | 3,9 |
| agent vault | 0 | 7 | 25,6 |

La capture du 30 novembre signale une chute de 100 % des impressions sur « upshift finance alternatives ». Beaucoup de requêtes sont longues et conversationnelles, sur le modèle des prompts d'IA (Upshift, Veda, Midas, Morpho). Aucune requête ne contient « yearn ».

### Indexation (export Search Console, `raw/gsc-indexing-export-2026-11-30.zip`)

| Période | Pages indexées | Pages non indexées | Impressions par jour |
| --- | --- | --- | --- |
| Septembre | 121 | 221 | 154 |
| Octobre | 103 | 283 | 188 |
| 1er au 27 novembre | 116 | 346 | 231 |

Au 27 novembre : 119 pages indexées et 359 non indexées.

Problèmes : 64 pages avec redirection, 50 en 404, 34 exclues par `noindex`, 32 « autre page avec canonical », 170 explorées mais non indexées, 4 découvertes mais non indexées, 3 doublons sans canonical choisi.

### Inspection d'URL (30 novembre 2026)

| URL | État | Canonical déclaré | Canonical retenu par Google |
| --- | --- | --- | --- |
| `/blog/sdk` | URL inconnue de Google | — | — |
| `/blog/agent-vaults` | Envoyée et indexée | `https://zyf.ai/...` | `https://www.zyf.ai/...` |
| `/blog/zyfai-august-protocol-report` | Envoyée et indexée | `https://zyf.ai/...` | `https://www.zyf.ai/...` |
| `/performance-detail` | Envoyée et indexée (dernier crawl le 25 octobre) | www | www |
| `/opportunities` | URL inconnue de Google | — | — |

Google corrige déjà le canonical du blog en www. Le correctif A4 joue donc surtout pour les moteurs IA et pour Bing, pas pour l'indexation Google.

### Bing Webmaster Tools

Non relevé : pas d'accès.
