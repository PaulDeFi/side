# Audit GEO — Zyfai (zyf.ai)

Date des passages : 30 novembre 2026. Données brutes : [answers.json](answers.json) (96 réponses, une ligne par requête × moteur × passage, avec texte, URL citées, résultats de recherche et requêtes lancées par le moteur).

## 1. Périmètre et limites

| Élément | Valeur |
| --- | --- |
| Moteurs | ChatGPT (recherche web forcée, modèle renvoyé `gpt-6`), Gemini, Perplexity |
| Surface | API via GetAnyAPI. Pas les applications grand public |
| Pays | ChatGPT : US pour les questions anglaises, FR pour les questions françaises. Gemini et Perplexity : pas de choix de pays |
| Jeu | 13 questions de découverte (hors marque), passées 2 fois ; 2 comparatives et 4 de marque, passées 1 fois |
| Profils | B2C (dépôt de stablecoins), B2B (wallet, néobanque), développeur (MCP), FR |
| Google | 10 requêtes Serper, première page, US (et FR pour une requête) |
| Coût | ≈ 0,22 $ (moteurs) + 0,02 $ (Google) |

**Non observé** : Claude, Google AI Overviews, Grok, Copilot ; les applications grand public (cartes, mémoire, connexion) ; la stabilité au-delà de deux passages ; le fan-out complet hors ChatGPT ; Search Console, GA4, PostHog et journaux serveur de zyf.ai (pas d'accès). Deux passages ne séparent pas une absence stable du bruit : les chiffres ci-dessous sont un point de départ, pas un score fiable.

## 2. Score de départ

Sur les 78 réponses de découverte (hors marque) :

| Indicateur | Zyfai |
| --- | --- |
| Nommé | 7 / 78 (9 %) |
| Recommandé (choix conseillé) | 4 / 78 (5 %), tous sur ChatGPT |
| Domaine zyf.ai cité | 3 / 78 |
| Réponses sans aucune recommandation | 45 / 78 (58 %) |

Par moteur, Zyfai nommé : ChatGPT 4/26, Perplexity 2/26 (en français, via Cryptoast), Gemini 1/26.

### Part de voix (78 réponses hors marque)

| Marque | Nommée | Recommandée |
| --- | --- | --- |
| Morpho | 32 (41 %) | 12 (15 %) |
| Aave | 31 (40 %) | 15 (19 %) |
| Beefy | 17 | 0 |
| Yearn | 14 | 2 |
| Spark | 13 | 0 |
| Upshift | 12 | 3 |
| Gauntlet | 11 | 0 |
| Yield Seeker | 11 | 0 |
| Pendle | 10 | 2 |
| Yield.xyz | 9 | 2 |
| **Zyfai** | **7 (9 %)** | **4 (5 %)** |

Concurrents qui n'étaient pas dans la liste `/compare` de Zyfai et qui ressortent : **Yield Seeker** (catégorie « agent IA »), **Kiln**, **Privy**, **Blockdaemon**, **YO Protocol**, **Almanak**, **Giza**, **Superform**, **Veda**, **Concrete**.

### Détail par question

`N` nommé, `C` zyf.ai cité, `R` recommandé, `@rang/nombre de marques`, deux passages par case.

| ID | Question | ChatGPT | Gemini | Perplexity | Recommandé à la place |
| --- | --- | --- | --- | --- | --- |
| D01 | best automated yield optimizer for stablecoins | absent ×2 | absent ×2 | absent ×2 | Morpho |
| D02 | best self-custodial way to earn yield on USDC | absent ×2 | absent ×2 | absent ×2 | Aave, Morpho |
| D03 | AI agent that moves my stablecoins to the best yield | absent ×2 | absent ×2 | absent ×2 | aucun (Yield Seeker nommé partout) |
| D04 | yield app that rebalances and exits risky pools | **R@1, NCR@1** | NC@1, absent | absent ×2 | Zyfai (ChatGPT) |
| D05 | best USDC yield on Base | absent ×2 | absent ×2 | absent ×2 | Morpho |
| D06 | safest stablecoin yield without giving up custody | absent ×2 | absent ×2 | absent ×2 | Aave |
| D07 | yield API / SDK for a wallet or neobank | absent ×2 | absent ×2 | absent ×2 | Yield.xyz |
| D08 | alternatives to Yearn | absent ×2 | absent ×2 | absent ×2 | Morpho |
| D09 | alternatives to Yield.xyz for a wallet | absent ×2 | absent ×2 | absent ×2 | Upshift, Kiln |
| D10 | MCP server to earn DeFi yield from Claude/ChatGPT | absent ×2 | absent ×2 | absent ×2 | aucun |
| D11 | best AI agents in DeFi for yield | **R@3, NCR@1** | absent ×2 | absent ×2 | Zyfai, Giza, Almanak |
| D12 | (FR) meilleur rendement USDC sans perdre la garde | absent ×2 | absent ×2 | absent ×2 | Aave, Morpho |
| D13 | (FR) agent IA qui optimise mes stablecoins | absent ×2 | absent ×2 | N@1 ×2 | aucun |

Lecture : Zyfai gagne quand la question décrit sa fonction exacte (« rebalances and exits risky pools », « AI agents for yield ») et seulement sur ChatGPT. Il perd sur les trois questions qui portent l'argent : la catégorie « agent IA » (D03), l'intégration B2B (D07, D09) et le MCP (D10). Sur ces quatre questions, aucun moteur n'a eu zyf.ai dans ses résultats de recherche.

## 3. Carte des sources (réponses hors marque)

| Domaine | Réponses qui le citent | Zyfai sur la page ? |
| --- | --- | --- |
| upshift.finance (4 comparatifs, octobre 2026) | 19 | Non. Upshift est un concurrent |
| eco.com | 12 | Non |
| deploy.finance (« best self-custodial USDC yield ») | 11 | Non |
| quicknode.com (« top 10 DeFi yield aggregators ») | 9 | Non |
| alchemy.com | 9 | Non vérifié |
| harvest.finance | 9 | Concurrent |
| yieldseeker.xyz | 8 | Concurrent |
| stablecoininsider.org / .com | 7 + 5 | Non |
| privy.io (`/yield-integrations`) | 6 | Non |
| cambrian.org (rapports Agentic Finance Q2 et Q3 2026) | 5 | **Oui** : « Zyfai, a rule-based yield-seeking agent », parmi les leaders par TVL |
| aiagentstore.ai (fiche Yield Seeker) | 5 | Non, pas de fiche Zyfai |
| partners.circle.com (fiches Yield Seeker, Yield.xyz) | 4 | Non : `/partner/zyfai` répond 404 |
| stablecoin.nyc (« Best DeFi AI agents », 26 octobre 2026) | — (cité sur D03) | Non |
| cryptoast.fr (« maximiser rendements USDC agent IA », octobre 2025) | Perplexity FR | **Oui**, article entier sur ZyFAI |

Google sur les mêmes requêtes (top 9) : zyf.ai est absent de toutes les requêtes hors marque, sauf `/compare` en position 6 sur « Yield.xyz alternatives ». Les fils Reddit r/defi sont dans le top 5 de trois requêtes. Sur « Zyfai », zyf.ai est premier, puis CoinMarketCap sous l'ancien nom « zyfi ».

## 4. Exactitude des réponses de marque

| Fait affirmé | Moteur | Vérité (doc Zyfai) | Source du fait affirmé |
| --- | --- | --- | --- |
| « Five supported chains: Base, Arbitrum, Ethereum, Sonic, Plasma » | ChatGPT, Gemini | Live sur Ethereum, Base, Arbitrum | DefiLlama liste 5 chaînes, avec encore 242 595 $ de TVL sur Sonic et 196 $ sur Plasma ; iq.wiki liste Base, Sonic, Arbitrum, Plasma |
| « Operates on Base and Arbitrum » (sans Ethereum) ; « founded 11 Nov 2025 » | Gemini | Ethereum live depuis mars 2026 | iq.wiki (fiche du 12 novembre 2025), post Binance Square |
| « Gas for agent transactions: covered by Zyfai » | ChatGPT, Gemini | Couvert sur Base et Arbitrum, payé par l'utilisateur sur Ethereum | **FAQ de la home de zyf.ai** : « We cover gas for Yield Agent transactions » |
| « Proceed with caution… verify that the high-severity Cecuro finding was fixed » | ChatGPT | La page Audits liste les rapports, sans statut des findings | Rapport Cecuro du 3 mars 2026 (1 high, 4 medium) |
| Sherlock « December 2025 » contre « November 11–21, 2025 » | Gemini, Perplexity | Les deux dates figurent chez Zyfai | Page Proxy de la doc (« December 2025 ») contre PDF `sherlock-audit-november-2025.pdf` |
| TVL ≈ 7,45 M$ | ChatGPT | Cohérent avec DefiLlama (7,46 M$) | DefiLlama |
| Routes vers Yearn | Perplexity | **Exact** : Yearn est dans la liste des protocoles approuvés sur Ethereum (article du 10 mars 2026) | Blog Zyfai |

Faits justes et repris partout : 10 % de commission sur le rendement seulement, pas de frais de dépôt ni de retrait, Safe7579 détenu par l'utilisateur, session keys et proxy de sécurité, SDK TypeScript `@zyfai/sdk`.

Chiffres publics qui se contredisent d'une surface à l'autre : 1,9 Md$ déplacés, 4 chaînes, 12 699 agents et 7,6 M$ d'AUM (one-pager de février 2026) ; 4,5 Md$ de volume agentique (doc Builders) ; 10 M$ d'AUM (rapport de janvier) ; 3,9 M$ (Cambrian Q2) ; 7,46 M$ (DefiLlama). Les compteurs « Moved by Agents » et « Yield Accounts » de la home sont vides dans le HTML.

Variantes du nom : « ZyFAI » (DefiLlama, Cambrian, Cryptoast, plusieurs réponses), « Zyfi » (CoinMarketCap, ancien produit zkSync), « Zyfai » (site).

## 5. Technique (crawl du 30 novembre 2026)

OBSERVÉ :

- **Robots** : `robots.txt` autorise tout sauf `/api/*` et `/admin/*`. GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Perplexity-User, Googlebot et Bingbot reçoivent 200 sur la home, `/builders` et le blog. Aucun blocage Vercel.
- **Contenu lisible sans JavaScript** : la home (1 513 mots), `/compare` et les pages `/compare/*` (195 à 280 mots), le blog et la doc Mintlify (`docs.zyf.ai`) sont dans le HTML.
- **Pages vides sans JavaScript** (titre seul) :

| URL | Mots dans le HTML | Cette URL a-t-elle été citée ? |
| --- | --- | --- |
| `/builders` (page SDK B2B) | 8 | Non |
| `/about` | 7 | Non |
| `/metrics` | 8 | Non |
| `/performance` | 8 | Oui, 2 fois |
| `/performance-detail` | 5 | Oui, 4 fois |
| `/vault` | 8 | Oui, 2 fois |
| `/agent` | 13 | Non |
| `/contact` | 8 | Non |
| `/opportunities` | 9 | Non |
| `agents.zyf.ai` (CLI agents) | 8 | Oui, 1 fois |

  ChatGPT cite donc des pages Zyfai dont il ne peut rien extraire d'autre que le titre.
- **Canonical du blog** : les articles déclarent un canonical `https://zyf.ai/blog/...`, qui répond 301 vers `https://www.zyf.ai/blog/...`. Le sitemap du blog liste aussi les URL `zyf.ai` (42 URL). Tous les articles déclarent donc une URL qui redirige.
- **Sitemap principal** : il mélange `www.zyf.ai` et `zyf.ai` (`llms.txt`, `skill.md`). `/opportunities`, lié depuis la home, n'y figure pas.
- **Anciens hôtes encore cités** : `blog.zyf.ai` (301 vers www, correct), `zyfai.mintlify.app` (doc dupliquée avec canonical vers `docs.zyf.ai`), `zyfaionepager.xyz` (one-pager « Confidential · Feb 2026 », sans `noindex`, cité par Perplexity).
- **Données structurées de la home** : `Organization` (logo, `sameAs` X et GitHub), `WebApplication`, `FAQPage`. Correct. Le `FAQPage` reprend la phrase fausse sur le gas.
- **`llms.txt`, `skill.md`, registre MCP** : présents. Le skill ne les compte pas comme des correctifs.

## 6. Écarts et correctifs

Ordre : requêtes d'achat où un concurrent est recommandé d'abord, puis exactitude, puis hygiène.

### Écart 1 — Les pages que ChatGPT cite n'ont aucun contenu lisible

**Écart.** ChatGPT a cité `/performance-detail` (4 fois), `/performance` (2) et `/vault` (2). Leur HTML contient 5 à 8 mots. Les compteurs de la home (« Moved by Agents », « Yield Accounts ») sont des `<span>` vides. `/builders`, la page qui répondrait à D07 et D09, ne contient que son titre. OBSERVÉ.

**Correctif.**
1. *Échec observé* : `https://www.zyf.ai/performance-detail` est cité, mais le rendement, la période et la méthode ne sont pas dans le HTML. Même écart sur 10 URL (tableau de la section 5).
2. *Actif* : `/performance-detail`, `/performance`, `/metrics`, `/builders`, `/vault`, `/agent`, `/about`, et les compteurs de la home.
3. *Un seul diff* : servir ces pages en HTML côté serveur (prérendu ou SSR sur Vercel), avec les chiffres datés et leur base de calcul (« APY net, période, source »). Les compteurs de la home sont rendus avec leur valeur, leur date et un lien vers DefiLlama.
4. *Mécanisme* : ChatGPT a déjà ces URL dans ses citations. Avec du texte, il aurait une phrase à reprendre. Que cela produise une recommandation reste une HYPOTHÈSE.
5. *Vérification* : `curl` sans JavaScript sur chaque URL (plus de 200 mots, chiffres présents), puis D04, D11 et C01 deux fois chacune sur ChatGPT après déploiement.
6. *Refus* : allonger `llms.txt` ou ajouter un schéma à la place du texte manquant.

### Écart 2 — La catégorie « agent IA » est tenue par Yield Seeker et des listes où Zyfai n'est pas

**Écart.** Sur D03 (« AI agent that moves my stablecoins »), les trois moteurs, sur deux passages, nomment Yield Seeker et jamais Zyfai. Les URL citées : `partners.circle.com/partner/yieldseeker`, `aiagentstore.ai/ai-agent/yield-seeker`, `stablecoin.nyc/posts/best-defi-ai-agents`, `cambrian.org` (Q2 et Q3), `cobo.com`, `eco.com`. Seul Cambrian nomme Zyfai, et ChatGPT ne reprend pas ce nom dans sa réponse. Zyfai n'a de page ni chez Circle ni sur aiagentstore.ai. OBSERVÉ.

**Correctif A — annuaires déjà cités.**
1. *Échec observé* : `partners.circle.com/partner/zyfai` répond 404, et aiagentstore.ai n'a pas de fiche Zyfai. Les deux plateformes sont citées sur D03 et D07.
2. *Actif* : une fiche Zyfai sur chacune.
3. *Un seul diff* : soumettre une fiche avec la même phrase de positionnement que la home, les trois chaînes live, la commission de 10 %, le lien vers `/performance-detail` une fois en HTML, et la catégorie « AI yield agent ». Pour Circle, seulement si Zyfai est éligible au programme partenaire (à confirmer par Zyfai).
4. *Mécanisme* : le moteur a déjà ouvert la fiche du concurrent sur ces plateformes. Une fiche Zyfai entrerait dans le même ensemble. HYPOTHÈSE.
5. *Vérification* : D03 deux fois sur chaque moteur après publication.
6. *Refus* : un pack de 50 annuaires crypto qu'aucune réponse n'a cités.

**Correctif B — listes éditoriales déjà citées.**
1. *Échec observé* : `stablecoin.nyc/posts/best-defi-ai-agents` (26 octobre 2026), `quicknode.com/builders-guide/best/top-10-defi-yield-aggregators` et `deploy.finance/blog/best-self-custodial-usdc-yield` ne mentionnent pas Zyfai.
2. *Actif* : ces trois URL.
3. *Un seul diff* : écrire à chaque auteur avec un fait vérifiable : TVL DefiLlama datée, lien vers le rapport Sherlock, accès de test, et les quatre incidents évités, documentés par un post-mortem daté.
4. *Mécanisme* : ces listes sont déjà dans l'ensemble récupéré. La place n'y cause pas forcément la mention. HYPOTHÈSE.
5. *Vérification* : présence et rang sur la page, puis D02, D03 et D06.
6. *Refus* : payer une place dans une liste que personne ne cite ; publier sa propre liste « best AI yield agents » avec Zyfai numéro 1.

**À noter (HYPOTHÈSE).** Cambrian et la home décrivent Zyfai comme « rule-based ». Rien ne prouve que ce mot l'exclut des réponses à « AI agent ». À tester avant de toucher au positionnement.

### Écart 3 — Les questions B2B (SDK et alternatives à Yield.xyz) sont tenues par les comparatifs d'Upshift

**Écart.** Sur D07 et D09, aucun moteur ne nomme Zyfai. Les URL citées : `upshift.finance/blog/stablecoin-yield-sdks` et `earn-providers-for-exchanges-and-wallets` (concurrent), `privy.io/yield-integrations`, `docs.yield.xyz`, `docs.blockdaemon.com`, `docs.morpho.org`. `/builders` est vide en HTML (écart 1). `/compare/yield-xyz` existe et est lisible, mais aucun moteur ne l'a eu dans ses résultats. Elle compare deux modèles sans les faits que reprennent les listes d'Upshift (frais, chaînes, actifs, délai de mise en ligne, partage de revenus). OBSERVÉ.

**Correctif.**
1. *Échec observé* : `https://www.zyf.ai/compare/yield-xyz` (236 mots) ne porte ni la commission, ni les chaînes, ni les actifs, ni le délai « live in under 24 hours », ni le partage de revenus « up to 35 % ». Ces deux derniers faits ne sont que dans la meta description de `/builders`. La page n'a pas de date ni de critères. Les 10 pages `/compare/*` ont le même gabarit.
2. *Actif* : `/compare/yield-xyz`, puis `/builders` une fois en HTML.
3. *Un seul diff* : ajouter en HTML un tableau daté « Yield.xyz / Zyfai » avec ces faits, une ligne « comment nous avons comparé » (critères, sources, date), et ce que Yield.xyz fait mieux (catalogue plus large, son propre signataire). Le passage existe déjà, il est à garder.
4. *Mécanisme* : la page est déjà sixième sur Google pour « Yield.xyz alternatives ». Un fait citable lui donne une ligne à reprendre si elle entre dans l'ensemble récupéré. HYPOTHÈSE.
5. *Vérification* : D07 et D09 deux fois par moteur ; position Google de `/compare` et `/compare/yield-xyz`.
6. *Refus* : demander à Upshift de lister Zyfai (concurrent direct) ; créer une page mince par question.

**Correctif complémentaire.** `privy.io/yield-integrations` (cité 6 fois) liste des fournisseurs d'Earn, sans Zyfai. Si le SDK fonctionne avec les wallets Privy (à confirmer par Zyfai), proposer à Privy une intégration documentée et l'entrée correspondante.

### Écart 4 — Le MCP officiel n'apparaît jamais

**Écart.** Sur D10, les moteurs citent le MCP d'Aave, le MCP de Yield.xyz, Krystal, web3juice et MetaLend. Zyfai a un MCP hébergé, une entrée dans le registre officiel (`io.github.ondefy/zyfai`) et une page de doc de 4 517 mots lisible en HTML (`docs.zyf.ai/docs/sdk/mcp-server`). Aucune n'a été citée. `agents.zyf.ai` (« Give your agents DeFi Yield ») et `/agent` sont vides sans JavaScript. Sur Google, la requête « MCP server DeFi yield Claude » ne montre aucune URL Zyfai. OBSERVÉ.

**Correctif.**
1. *Échec observé* : `https://agents.zyf.ai/` contient 8 mots en HTML, et `/agent` 13.
2. *Actif* : `agents.zyf.ai`.
3. *Un seul diff* : servir la page en HTML, avec le title et le H1 « MCP server for DeFi yield in Claude, ChatGPT and Cursor », l'endpoint `https://mcp.zyf.ai/mcp`, la commande d'installation, ce que le serveur peut faire sans authentification (lecture des opportunités), et un lien vers la page de doc.
4. *Mécanisme* : les pages citées sur D10 sont des pages produit MCP qui nomment l'usage dans leur titre. HYPOTHÈSE pour le gain.
5. *Vérification* : D10 deux fois par moteur. Puis le test agent ci-dessous.
6. *Refus* : poster sur Reddit pour être cité.

**Test outil développeur (non fait dans cet audit).** Demander à Claude Code et à Cursor, sans nommer Zyfai, « add DeFi yield to my wallet app », puis en le nommant. Noter si l'agent installe `@zyfai/sdk` avec la seule doc, exécuter le code, et relever où il bloque (clé API côté client, SIWE, versions).

### Écart 5 — Des faits faux viennent de pages que Zyfai contrôle ou peut corriger

**Correctif A — gas.**
1. *Échec observé* : la FAQ de la home de zyf.ai (HTML et JSON-LD `FAQPage`) dit « We cover gas for Yield Agent transactions ». La doc dit que le gas est payé par l'utilisateur sur Ethereum. ChatGPT et Gemini répètent « gas covered ».
2. *Actif* : `https://www.zyf.ai/`, bloc « What are the fees? ».
3. *Un seul diff* : « We cover gas for Yield Agent transactions on Base and Arbitrum. On Ethereum, you pay gas. », dans le texte et dans le JSON-LD.
4. *Mécanisme* : ChatGPT a cité la home sur B03. Le moteur a déjà la page.
5. *Vérification* : B03 deux fois par moteur.
6. *Refus* : retirer la mention des frais pour éviter le sujet.

**Correctif B — chaînes.**
1. *Échec observé* : `defillama.com/protocol/zyfai` liste Sonic et Plasma, avec encore du TVL, sous le nom « ZyFAI » et une description générique. `iq.wiki/wiki/zyfai` liste Base, Sonic, Arbitrum, Plasma et une date de fondation au 11 novembre 2025.
2. *Actif* : la FAQ « Supported chains » de la doc et de la home, puis DefiLlama et iq.wiki.
3. *Un seul diff* : une phrase sur zyf.ai et dans la doc, « Live: Ethereum, Base, Arbitrum. Sonic and Plasma: [statut exact, à fournir par Zyfai] ». Puis la même phrase et le nom « Zyfai » proposés à DefiLlama (via leur canal de mise à jour des listings) et sur la fiche iq.wiki, qui est éditable.
4. *Mécanisme* : ChatGPT cite DefiLlama comme source de « five chains ».
5. *Vérification* : B03 deux fois par moteur après la mise à jour de DefiLlama.
6. *Refus* : affirmer que Sonic n'existe plus si 242 595 $ y sont encore.

**Correctif C — audits.**
1. *Échec observé* : sur B02, ChatGPT conclut « Proceed with caution » parce que `docs.zyf.ai/docs/product/overview/audits` ne dit pas si le finding high et les 4 medium de Cecuro (3 mars 2026) sont corrigés. La date Sherlock diverge aussi : « December 2025 » sur la page Proxy, « November » dans le nom du PDF.
2. *Actif* : la page Audits de la doc.
3. *Un seul diff* : sous chaque rapport, un tableau des findings par sévérité avec leur statut (corrigé, accepté) et le lien vers le commit ou la revue de correction, plus une date Sherlock unique. Statuts et liens à fournir par Zyfai.
4. *Mécanisme* : la réponse de ChatGPT nomme exactement ce fait manquant comme raison de prudence.
5. *Vérification* : B02 deux fois par moteur.
6. *Refus* : retirer le rapport Cecuro.

### Écart 6 — Chiffres incohérents et one-pager confidentiel indexé

1. *Échec observé* : `zyfaionepager.xyz` (« Confidential · Feb 2026 » ; 1,9 Md$ déplacés, 4 chaînes, 7,6 M$ d'AUM) est public, sans `noindex`, et cité par Perplexity. La home affiche des compteurs vides. La doc Builders annonce 4,5 Md$.
2. *Actif* : `zyfaionepager.xyz`.
3. *Un seul diff* : décision à prendre par Zyfai. Soit `noindex` et accès restreint, soit retrait du mot « Confidential » et mise à jour des chiffres sur la même base que la home.
4. *Mécanisme* : un moteur qui trouve deux bases différentes reprend la première qu'il lit.
5. *Vérification* : `curl` de l'en-tête `X-Robots-Tag` ; recherche Google `site:zyfaionepager.xyz`.
6. *Refus* : un chiffre différent par audience.

### Écart 7 — Canonical du blog vers une redirection

1. *Échec observé* : `https://www.zyf.ai/blog/sdk` déclare `canonical = https://zyf.ai/blog/sdk`, qui répond 301 vers la version www. Vérifié sur les 42 articles du sitemap du blog, qui liste lui aussi la version sans www. La page `/blog` n'a pas de canonical.
2. *Actif* : le gabarit des articles et `https://www.zyf.ai/blog/sitemap.xml`.
3. *Un seul diff* : canonical, `og:url` et sitemap du blog en `https://www.zyf.ai/blog/...`. Même chose pour `llms.txt` et `skill.md` dans le sitemap principal. Ajouter `/opportunities` au sitemap.
4. *Mécanisme* : un signal d'URL unique pour Google et Bing. Effet sur les citations : HYPOTHÈSE.
5. *Vérification* : inspection d'URL dans Search Console (canonical choisi par Google) sur trois articles.
6. *Refus* : changer de domaine ou supprimer des articles.

## 7. Plan d'exécution

| Priorité | Action | Écart | Effort | Qui fournit |
| --- | --- | --- | --- | --- |
| 1 | Servir en HTML `/builders`, `/performance-detail`, `/performance`, `/metrics`, `/vault`, `/agent`, `/about`, `agents.zyf.ai` et les compteurs de la home | 1, 3, 4 | Moyen (dev) | Équipe front |
| 2 | Phrase « gas » corrigée dans la FAQ de la home (texte et JSON-LD) | 5A | Faible | Contenu |
| 3 | Statut des findings Cecuro et Sherlock sur la page Audits, avec une date Sherlock unique | 5C | Faible | Zyfai (statuts) |
| 4 | Phrase « chaînes live » sur le site et dans la doc, puis DefiLlama et iq.wiki (nom « Zyfai », description, chaînes) | 5B | Faible | Zyfai (statut de Sonic et Plasma) |
| 5 | Tableau factuel daté sur `/compare/yield-xyz`, puis sur les 9 autres `/compare/*` | 3 | Moyen | Contenu |
| 6 | Fiches Circle Partners (si éligible) et aiagentstore.ai | 2 | Faible | BD |
| 7 | Prise de contact avec stablecoin.nyc, Quicknode, deploy.finance et Privy | 2, 3 | Moyen | BD |
| 8 | Canonical et sitemap du blog en www ; décision sur le one-pager | 6, 7 | Faible | Dev, direction |
| 9 | Test agents de code (Claude Code, Cursor) sur le SDK et le MCP | 4 | Moyen | Dev |

Mesure à mettre en place en parallèle : Search Console et Bing Webmaster Tools sur `www.zyf.ai` (impressions des requêtes D01 à D13) ; PostHog ou GA4 pour les referrals `chatgpt.com`, `perplexity.ai` et `gemini.google.com` et les inscriptions qui en viennent ; journaux Vercel filtrés sur OAI-SearchBot, ChatGPT-User, PerplexityBot et Claude-User pour les URL de la priorité 1.

Relance : le même jeu (`answers.json`) chaque mois, et après une nouvelle version de modèle ou un lancement concurrent (Yield Seeker, Upshift, Yield.xyz).

## 8. Refusé pour cet audit

- Bloquer ou débloquer `GPTBot` : rien n'est bloqué, ce n'est pas la cause.
- Enrichir `llms.txt` ou ajouter des types schema.org à la place des textes absents du HTML.
- Publier sur Reddit ou X pour être cité.
- Un programme de 30 articles de blog : le blog est déjà lisible et compte 42 articles ; l'écart porte sur des pages précises.
- Promettre une mention ou une recommandation après ces correctifs.

## 9. Complément Claude (API Anthropic, 30 novembre 2026)

Données : [claude-answers.json](claude-answers.json). Mêmes 19 questions, recherche web activée (3 recherches maximum par question), client `lib/claude-message.ts`, 32 appels, 0,70 $.

- **Hors marque :** Zyfai est nommé 3 fois sur 26 (D03, D04 et D13, une seule fois sur deux passages pour chacune). zyf.ai est cité 2 fois. Sur D04, Claude le désigne comme « the closest match ». Aave est nommé 20 fois, Morpho 19.
- **Comparatives :** Claude conseille Morpho en direct face à Zyfai, et Yearn face à Zyfai. Ses raisons : chiffres « self-reported », part des incentives non séparée, et une vault Zyfai à 2 000 $ de TVL sur tradingstrategy.ai.
- **Sécurité :** « I didn't find a Sherlock report to check that against ». Le PDF existe (`zyf.ai/sherlock-audit-november-2025.pdf`, 200), mais la page Audits n'en donne aucun résumé en texte. Claude ajoute que Basescan affiche « No Contract Security Audit Submitted » pour le token ZFI, et que le statut du finding high de Cecuro reste inconnu.
- **Faits anciens repris :**
  - le Medium `zyfiofficial` (« Zyfai expands to Plasma », rapport de novembre à 17,08 % d'APY, 8,4 M$ d'AUM sur « four chains ») ;
  - le rapport d'août 2026 (frais prélevés « only when a rebalance occurs ») ;
  - la fiche `atskills.one/bankrbot/zyfai`, qui liste Plasma (9745) ;
  - `zyfai.mintlify.app` ;
  - DefiLlama (5 chaînes).
- **Sources citées :** 111 pages tierces ouvertes, **une seule** nomme Zyfai (Basescan). Les plus citées : stablecoininsider.org (10 réponses), eco.com (9), coinstancy.com (7), yieldseeker.xyz (5), spark.money (4), vaults.fyi (blog et docs, sur les questions B2B), glama.ai (fiches de serveurs MCP, sur D10).
- **MCP :** sur glama.ai, Zyfai n'apparaît que comme connecteur (`io.github.ondefy`), sans fiche serveur. Une recherche « zyfai » y renvoie 0 serveur.

## 10. À demander à Zyfai

- Le statut exact des positions sur Sonic et Plasma.
- Le statut de correction de chaque finding Cecuro et Sherlock, avec les liens.
- La base officielle des chiffres publics (volume, AUM, nombre de comptes) et leur date.
- L'éligibilité au programme partenaire Circle et la compatibilité du SDK avec les wallets Privy.
- La décision sur `zyfaionepager.xyz`.
- L'accès à Search Console, à PostHog ou GA4, et aux journaux Vercel.
