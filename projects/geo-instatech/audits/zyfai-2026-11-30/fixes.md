# Zyfai — correctifs GEO à appliquer

Source : [audit-geo.md](audit-geo.md) (crawl et passages du 30 novembre 2026 sur ChatGPT, Gemini, Perplexity et Claude). Chaque correctif a une vérification. Ce qui est marqué **[à fournir]** est une donnée que seul Zyfai connaît : ne pas l'inventer.

Test commun « sans JavaScript » (les robots de ChatGPT, Claude et Perplexity n'exécutent pas le JS) :

```bash
words() { curl -sL -A "Claude-User" "$1" | python3 -c "import sys,re;t=re.sub(r'<script.*?</script>|<style.*?</style>|<[^>]+>',' ',sys.stdin.read(),flags=re.S);print(len(t.split()),'mots',sys.argv[1])" "$1"; }
```

---

## A. Site www.zyf.ai (dev)

### A1. Servir en HTML les pages vides sans JS — priorité 1

Aujourd'hui, ces pages ne contiennent que leur titre (5 à 13 mots). ChatGPT cite déjà `/performance-detail` (4 fois), `/performance` (2 fois) et `/vault` (2 fois), et Claude cite `/performance-detail` et `/vault`.

| URL | Ce qui doit être dans le HTML initial |
| --- | --- |
| `/performance-detail`, `/performance` | APY net par vault, **APY de base séparé des incentives (rZFI, campagnes)**, période, date, méthode de calcul, lien Dune et DefiLlama |
| `/metrics` | TVL, volume, nombre de comptes, avec date et source |
| `/builders` | Ce que fait le SDK, chaînes, actifs, commission, « live in under 24 hours », partage de revenus « up to 35 % », lien doc |
| `/vault`, `/agent` | Ce que fait le produit, chaînes live, frais, garde (Safe7579), liens doc |
| `/about`, `/contact`, `/opportunities` | Texte de la page |
| Home : compteurs « Moved by Agents », « Yield Accounts » | Valeur rendue côté serveur, avec date et source (pas des `<span>` vides) |

Comment : prérendu ou SSR (Server Components / `generateStaticParams` / ISR). Les données live peuvent s'hydrater ensuite, mais une valeur datée doit être dans le HTML.

Vérification : `words https://www.zyf.ai/performance-detail` (et les autres) affiche plus de 200 mots, et les chiffres sont présents dans `curl`.

### A2. Corriger la phrase sur le gas (texte + JSON-LD `FAQPage` de la home)

Remplacer « We cover gas for Yield Agent transactions » par :

> We cover gas for Yield Agent transactions on Base and Arbitrum. On Ethereum, you pay gas.

Vérification : `curl -s https://www.zyf.ai/ | grep -o "We cover gas[^<\"]*"` donne la nouvelle phrase deux fois (dans le HTML et dans le JSON-LD).

### A3. Phrase « chaînes live », identique partout (home, FAQ, doc)

> Live: Ethereum, Base, Arbitrum. Sonic and Plasma: **[à fournir : statut exact, ex. « withdrawals only since <date> »]**.

Contexte : DefiLlama montre encore 242 595 $ sur Sonic et 196 $ sur Plasma. Ne pas écrire que ces chaînes n'existent plus.

### A4. Canonical et sitemaps en www

- Blog : `canonical` et `og:url` passent de `https://zyf.ai/blog/...` à `https://www.zyf.ai/blog/...` (42 articles, un seul gabarit).
- `/blog` : ajouter un canonical.
- `https://www.zyf.ai/blog/sitemap.xml` : URL en www.
- Sitemap principal : `llms.txt` et `skill.md` en www ; ajouter `/opportunities`.

Vérification :

```bash
curl -s https://www.zyf.ai/blog/sdk | grep -o '<link rel="canonical"[^>]*>'   # → https://www.zyf.ai/blog/sdk
curl -s https://www.zyf.ai/blog/sitemap.xml | grep -c "<loc>https://zyf.ai"     # → 0
```

### A5. Pages de comparaison

- `/compare/yield-xyz` d'abord, puis les 9 autres `/compare/*` : ajouter un tableau HTML daté (commission, chaînes, actifs, délai de mise en ligne, partage de revenus), une ligne « comment nous avons comparé » (critères, sources, date) et ce que le concurrent fait mieux.
- `/compare/morpho` : ajouter APY de base contre incentives, TVL (lien DefiLlama) et lien Dune. Claude recommande Morpho à la place de Zyfai parce que ces chiffres sont « self-reported » et non ventilés.
- **Créer `/compare/yearn`** (absente). Claude recommande Yearn face à Zyfai, et « alternatives to Yearn » fait partie des questions testées. Même gabarit, avec la mention honnête que Zyfai route aussi vers Yearn sur Ethereum.

C'est la seule création de page de la liste.

### A6. `zyfaionepager.xyz` — décision à prendre

La page affiche « Confidential · Feb 2026 », est indexée et Perplexity la cite. Ses chiffres ne correspondent pas à ceux du site. Deux options :

- `X-Robots-Tag: noindex` et accès restreint ;
- retirer « Confidential » et aligner les chiffres sur la base du site.

Vérification : `curl -sI https://zyfaionepager.xyz | grep -i x-robots-tag`.

---

## B. Doc docs.zyf.ai (Mintlify)

### B1. Page Audits : résumé en texte

Claude répond « I didn't find a Sherlock report », alors que le PDF existe (`/sherlock-audit-november-2025.pdf`). ChatGPT conclut « Proceed with caution » à cause du finding high de Cecuro.

Pour chaque rapport (Sherlock, Cecuro), écrire en HTML :

- une date unique (Sherlock : « November 11–21, 2025 » dans le PDF, mais « December 2025 » sur la page Proxy, à aligner) ;
- le périmètre (contrats, commit) ;
- un tableau des findings par sévérité, avec statut (corrigé, accepté) et lien vers le commit **[à fournir]** ;
- le lien vers le PDF.

### B2. Phrase « chaînes live » (même texte qu'en A3) dans la FAQ et la page Supported chains

### B3. Règle de prélèvement des frais

Le rapport d'août dit que les frais sont prélevés « only when a rebalance occurs », alors que la doc dit hebdomadaire. Claude reprend l'ancienne version. Écrire la règle actuelle dans la FAQ de la doc, en une phrase.

### B4. `zyfai.mintlify.app` → 301 vers `docs.zyf.ai`

Claude cite encore cette URL.

Vérification : `curl -sI https://zyfai.mintlify.app/docs/product/other/faq | head -3` renvoie un 301 vers docs.zyf.ai.

### B5. `agents.zyf.ai` (page MCP / CLI) en HTML

Contenu attendu :

- title et H1 « MCP server for DeFi yield in Claude, ChatGPT and Cursor » ;
- l'endpoint `https://mcp.zyf.ai/mcp` ;
- la commande d'installation ;
- ce qui marche sans authentification ;
- un lien vers `docs.zyf.ai/docs/sdk/mcp-server`.

Vérification : `words https://agents.zyf.ai/` affiche plus de 150 mots.

---

## C. Contenus Zyfai hors site (ajouter une note, ne rien supprimer)

| URL | Correctif |
| --- | --- |
| `blog.zyf.ai/zyfai-august-protocol-report` | Note en tête : « Update <date> : fees are now collected weekly, see <lien doc> » |
| `medium.com/@zyfiofficial/zyfai-expands-to-plasma-...` | Note en tête avec les chaînes live actuelles + lien |
| `zyfiofficial.medium.com/zyfai-november-yield-report-...` | Note : APY de base vs incentives, chiffres à jour + lien `/performance-detail` |
| `atskills.one/bankrbot/zyfai` | Mettre à jour la source du skill (Plasma 9745 encore listé) |

---

## D. Fiches tierces (BD / communauté)

| Où | Action |
| --- | --- |
| Basescan, token ZFI | Soumettre l'audit (aujourd'hui : « No Contract Security Audit Submitted », repris par Claude) |
| DefiLlama `protocol/zyfai` | Nom « Zyfai », description, chaînes (via leur canal de mise à jour des listings) |
| iq.wiki `zyfai` | Chaînes, date, Ethereum live depuis mars 2026 (fiche éditable) |
| CoinMarketCap | Nom encore « zyfi » |
| glama.ai | Créer la fiche serveur `ondefy/zyfai-mcp-server` (aujourd'hui seulement connecteur, 0 serveur sur « zyfai ») ; idem mcp-gallery.jp |
| aiagentstore.ai, partners.circle.com | Fiche Zyfai (Circle : `/partner/zyfai` répond 404 ; si éligible **[à fournir]**) |
| vaults.fyi | Demander l'indexation des vaults Zyfai (source de Claude sur les questions SDK B2B) |
| stablecoininsider.org, eco.com, coinstancy.com, spark.money, stablecoin.nyc, quicknode, deploy.finance, privy.io | Contact auteur avec des faits vérifiables : TVL DefiLlama datée, rapport Sherlock, post-mortems. Aucune de ces pages ne nomme Zyfai aujourd'hui |

---

## Ce qu'il ne faut pas faire

- Publier une série d'articles de blog : 42 articles sont déjà lisibles, et les écarts portent sur des pages précises.
- Allonger `llms.txt` ou ajouter du schema à la place du texte manquant dans le HTML.
- Poster sur Reddit ou X pour être cité.
- Retirer le rapport Cecuro ou la mention des frais.

## Mesure avant/après

GA4 seul ne suffit pas : beaucoup de visites venant d'une IA arrivent sans référent et sont comptées en « direct ».

| Niveau | Où | Avant (référence) | Après |
| --- | --- | --- | --- |
| 1. Présence dans les réponses (indicateur principal) | Relance des questions de l'audit | `answers.json` et `claude-answers.json` du 30 nov. 2026 | Mêmes questions, deux passages par moteur : Zyfai nommé, recommandé, zyf.ai cité |
| 2. Lecture des pages par les robots IA | Logs Vercel, user agents `ChatGPT-User`, `OAI-SearchBot`, `PerplexityBot`, `Perplexity-User`, `Claude-User` | 28 jours avant | 28 jours après, sur les URL corrigées (A1, B5) |
| 3. Trafic et conversions | GA4 ou PostHog, source correspondant à `chatgpt\.com\|openai\.com\|perplexity\.ai\|gemini\.google\.com\|claude\.ai\|copilot\.microsoft\.com` (ChatGPT ajoute aussi `utm_source=chatgpt.com`) | Export des 28 jours précédant le déploiement | Sessions, landing pages, inscriptions, connexions de wallet, dépôts |
| 4. Recherche classique | Search Console (propriété domaine `zyf.ai`) et Bing Webmaster Tools | Export des 28 jours précédents | Impressions, clics et position sur les requêtes de l'audit et les pages corrigées ; canonical retenu par Google sur 3 articles (A4) |

Règles :

- **Accès à vérifier :** GA4 ou PostHog, Search Console, Bing Webmaster Tools et logs Vercel.
- **Avant le déploiement :** exporter les 28 derniers jours.
- **Pendant le déploiement :** annoter chaque mise en production avec sa date dans GA4 ou PostHog, et déployer par lots (A1, puis A2 à A4, puis B, puis C et D) pour savoir quel correctif a produit quel effet.
- **Pour conclure :** juger sur deux ou trois relances mensuelles, pas sur une seule. Les réponses des moteurs varient d'un passage à l'autre, et le volume venant des IA est faible.
- **À exclure :** le TVL et les dépôts on-chain, qui bougent avec l'APY, le marché et les campagnes. Ils ne mesurent pas le GEO.

Relance : le coût est d'environ 0,25 $ pour ChatGPT, Gemini et Perplexity, plus 0,70 $ pour Claude. À regarder en priorité : B02 (sécurité), B03 (frais et chaînes), C01 et C02 (Morpho, Yearn), D04, D07, D10, D11.
