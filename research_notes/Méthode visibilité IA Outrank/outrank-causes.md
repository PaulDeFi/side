# Outrank: causes of weak AI visibility

Scope: what Outrank itself publishes, as of 28 November 2026, about why a brand is or is not cited by ChatGPT, Perplexity, Gemini, Claude, Copilot, Google AI Overviews and AI Mode. Evidence labels used below:

- **OBSERVED ON THEIR SITE** — a measurement, company document, or third-party study that Outrank quotes with a number. Association is not treated as proof of cause unless they isolated it.
- **THEIR HYPOTHESIS** — a mechanism they assert beyond what that measurement isolates.
- **UNSUPPORTED** — a recommendation with no study, number, or case on the pages reviewed.

Outrank’s own framing, on [AI visibility](https://www.outrank.so/ai-visibility): “ChatGPT, Perplexity, Gemini and Google AI all search the web before they answer.” They name three commercial causes: “AI has nothing of yours to quote”; “Nobody else references you”; “One hero post does not compound.” They also say they cannot guarantee a mention: “Nobody controls what an assistant says.”

Their main original datasets:

- 200 customer sites, Ahrefs citations September 2026 matched to Search Console. [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt). Published 1 October 2026, updated 25 October 2026. They state “Correlation is not causation.”
- 96 questions × 4 assistants, 2,671 cited sources, 20 October 2026, plus a ChatGPT re-run of 48 questions logging pages opened. Same page and [AI citation analyzer](https://www.outrank.so/ai-citations).
- 91,493 ChatGPT buying-question answers, 962,127 sources, 17,089 “best X” lists, 23 October–23 November 2026, plus a 4-engine scan of 64 sites’ questions. [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations). Published 23 November 2026. Caveat on that page: “Named is not caused.”

## Which technical causes does Outrank name?

### Takeaway

Outrank treats crawl permission and server-rendered text as real gates, and treats llms.txt, blocking GPTBot, blocking Google-Extended, and special AI schema as things that do **not** decide citations. Indexation shows up in their data only as “pages Google already shows,” which is their strongest measured predictor. Sitemap submission to Bing is advice, not a measured cause.

### Cited Findings

**Robots.txt and the wrong bot. OBSERVED ON THEIR SITE (they quote each company’s crawler docs, October 2026), plus THEIR HYPOTHESIS that allowing the bot is enough to be cited.**

- Blocking `OAI-SearchBot` removes pages from ChatGPT search answers; navigational links may remain. Blocking `GPTBot` “does not remove you from ChatGPT search.” `ChatGPT-User` “may not apply” because the visit is user-initiated. OpenAI: robots.txt changes take about 24 hours. — [Why ChatGPT skips your site](https://www.outrank.so/blog/why-chatgpt-skips-your-site): “ChatGPT search only shows sites that let OpenAI's OAI-SearchBot crawl them.”
- Same split for PerplexityBot vs Perplexity-User, Claude-SearchBot vs ClaudeBot vs Claude-User. — [Technical SEO best practices](https://www.outrank.so/blog/technical-seo-best-practices).
- A CDN or firewall can block the bot even if robots.txt allows it. They cite OpenAI’s search-bot IP list and Cloudflare’s July 2025 prompt that asked every new domain whether to block AI crawlers. — [Why ChatGPT skips your site](https://www.outrank.so/blog/why-chatgpt-skips-your-site).
- They add that opening the door is not the citation: “Opening the door doesn't guarantee citations.” — [Technical SEO best practices](https://www.outrank.so/blog/technical-seo-best-practices).

**Google-Extended. OBSERVED ON THEIR SITE as a non-cause for Google’s AI answers (they quote Google).**

- `Google-Extended` controls “Training Gemini; grounding in the Gemini app and Vertex AI.” A disallow leaves “Search, AI Overviews and AI Mode unaffected.” AI Overviews and AI Mode “are fed by Googlebot.” — [What is Google-Extended](https://www.outrank.so/blog/what-is-google-extended) and [Technical SEO best practices](https://www.outrank.so/blog/technical-seo-best-practices): “blocking Google-Extended won't take you out of them.”

**llms.txt. OBSERVED ON THEIR SITE as not a citation cause. They sell a generator and still say this.**

- “Google says Google Search ignores llms.txt files, and that having one will neither help nor harm your visibility or rankings in Google Search.” Google Search Central, updated 10 July 2026. — [llms.txt generator](https://www.outrank.so/seotools/llms-txt-generator).
- Ahrefs, June 2026, as they report it: of about 38,000 sites with a valid file among 137,000 domains, “97% got no requests for it at all in May 2026.” Of requests that did arrive, 19.5% came from named AI tools; GPTBot first, Claude-Code second; “no AI bot went looking for a file that wasn't there.” — same page.
- “SE Ranking found no link between having llms.txt and how often about 300,000 domains are cited in AI answers, and found the file on 10.13% of them.” — same page, via Search Engine Journal.
- They quote John Mueller, June 2025, “no AI system currently uses llms.txt,” and a June 2026 Reddit thread where he still called it speculative. — same page.
- Google’s July 2026 generative-AI guide, as they summarize it: llms.txt, special AI markup, and content “chunking” “are not needed for Google Search.” — [Technical SEO best practices](https://www.outrank.so/blog/technical-seo-best-practices).
- Product page still says the file “is quick and costs nothing, though it does not replace being cited on other sites.” — [Get mentioned by LLMs](https://www.outrank.so/get-mentioned-by-llms).

**JavaScript and crawlability of the HTML. OBSERVED ON THEIR SITE via Vercel (December 2024), applied by Outrank as a gate. The Linear homepage is their own illustration, not a citation experiment.**

- “OpenAI's crawlers, Anthropic's ClaudeBot and PerplexityBot download JavaScript files but never execute them. Gemini (which runs on Googlebot's infrastructure) and Applebot do render pages.” — [How AI reads your website](https://www.outrank.so/blog/how-ai-reads-your-website).
- What they say reaches the model: HTML text, HTML tables, alt text and captions, CSS-hidden tabs already in the HTML. What does not, for ChatGPT, Claude and Perplexity: text inside images, JS-injected content, click-fetched tabs and FAQs, video/audio without a transcript, pricing only inside a widget. — same page.
- Their June 2026 conversion of Linear’s homepage: “543 words, 4 headings,” screenshots with empty alt text. Mechanism they attach: “If the words don't say it, the model guesses, or it lifts the answer from a competitor's page.” — same page. **THEIR HYPOTHESIS** for that last sentence; the word count is observed.
- Checklist items with no measurement attached: HTTP 200, no login or cookie wall, no bot challenge. — same page and [Why ChatGPT skips your site](https://www.outrank.so/blog/why-chatgpt-skips-your-site). **UNSUPPORTED** as a measured citation cause; they list them as checks.

**Indexation, defined as pages Google shows. OBSERVED ON THEIR SITE (correlation). Mechanism is THEIR HYPOTHESIS, which they partly test with a partial correlation.**

- Spearman correlation of Google impressions (28 days) with total AI citations: **0.80**. Clicks 0.75. Pages earning clicks 0.72. Pages earning impressions 0.63. Months publishing with Outrank 0.55. Articles published 0.53. Domain Rating 0.43. Verified backlinks 0.40. — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- “67% of websites studied with fewer than 50 pages showing in Google had zero AI citations.” Median citations by Google-visible pages: under 50 → 0 (15 sites); 50–149 → 5; 150–399 → 13.5; 400–999 → 57; 1,000+ → 121.5. “None of the 110 sites with 400 or more visible pages had zero.” — same page.
- Partial correlation of Domain Rating with citations, controlling for impressions: **0.12**. Their reading: “authority does its work by earning the impressions in the first place.” — same page.
- Sample limits they print: 200 Outrank customers with Search Console and at least 500 impressions in 28 days, stratified by traffic; hosted subdomains excluded; 53,068 Ahrefs citations, median 43 per site, 17 sites with none; Grok returned no citations. “Ahrefs tracks a large but fixed set of prompts.” Snapshot, not a time series. — same page.

**Sitemap. THEIR HYPOTHESIS, not measured.**

- “verify your site in Bing Webmaster Tools and submit your sitemap there (many sites only ever set up Google).” Reason given: “OpenAI names Microsoft among its search partners,” and a September 2026 Peec AI investigation “found it also blends results from its own index and several other providers.” — [Why ChatGPT skips your site](https://www.outrank.so/blog/why-chatgpt-skips-your-site). No before/after of sitemap submission vs citations on the pages reviewed.

**Schema and special AI markup. OBSERVED ON THEIR SITE as not required. A mild “helps machines interpret” line is THEIR HYPOTHESIS. No Outrank case isolates schema repair as the cause of citations.**

- Myth table: “AI Overviews need special schema or ‘chunked’ content” → “Structured data isn't required for generative AI features, and there's no special markup; no need to break content into small pieces.” Source: Google’s AI features guide, July 2026. — [Technical SEO best practices](https://www.outrank.so/blog/technical-seo-best-practices).
- FAQ rich results “no longer shown at all from May 7, 2026.” How-to rich results retired September 2023. “Retired markup does no harm.” — [What is SEO rich text](https://www.outrank.so/blog/what-is-seo-rich-text) and [Schema markup generator](https://www.outrank.so/seotools/schema-markup-generator): “Don't spend new time on it for Google… other tools can read them.”
- Local advice: “Structured data (LocalBusiness, Service, Product) helps machines interpret a page when it matches what is visible; it won't rescue weak content.” — [AI SEO for small business](https://www.outrank.so/blog/ai-seo-for-small-business). No number attached.
- They still tell writers to add `Article` or `BlogPosting`, usually via the CMS, and to test it in Google’s Rich Results Test. — [How to optimize blog posts](https://www.outrank.so/blog/optimize-blog-posts-seo). That is a Google rich-result habit, not an AI-citation result.

**Page speed. They point elsewhere and downplay it.** “Speed scores barely matter to these crawlers, but server response time does.” — [How AI reads your website](https://www.outrank.so/blog/how-ai-reads-your-website). The linked speed article was not opened for this note. Treat the “barely matter” line as their claim, not a number from this pass.

### Inferences

- An audit that fails a site for a missing llms.txt, a GPTBot block, a Google-Extended block, or missing FAQ schema is using causes Outrank has publicly retired or narrowed.
- The technical causes they still treat as real are: OAI-SearchBot / PerplexityBot / Claude-SearchBot (and Googlebot) actually allowed, including at the CDN; the answer existing in the HTML those bots fetch; and the page already being shown by Google (and, they suspect, Bing).
- “Not indexed” in their vocabulary means “few URLs earning Google impressions,” not a separate indexation bug. Their floor is descriptive: under 50 Google-visible pages, zero citations were common in this customer sample.

### Gaps

- No Outrank page reviewed measured robots.txt blocks, JS rendering, or sitemap presence as variables inside the 200-site correlation. Those gates are argued from vendor docs and Vercel, then assumed.
- The query-fan-out study page linked from the visibility page was not opened. The “57% of ChatGPT’s searches add 2026” figure is taken from [AI visibility](https://www.outrank.so/ai-visibility), not from the study write-up.
- No Outrank case study isolates a technical fix (schema, rendering, robots) with a before/after citation count. Customer cases bundle publishing and links. See the evidence section.

## Which on-page content causes do they name?

### Takeaway

Outrank’s measured on-page pattern is format and coverage: assistants cite listicles, guides and comparisons, and sites with more articles get more citations even at similar Google visibility. “Answer in the first sentences,” question-shaped headings, entities, statistics and a visible FAQ are writing rules they repeat. Only the format shares and the article-count correlation are measured. Expert quotations are not a cause they document.

### Cited Findings

**Not enough answer pages, and not enough of them indexed. OBSERVED ON THEIR SITE.**

- Partial rank correlation of articles published with citations, controlling for impressions: **0.33**. Among the most visible third of the 200 sites (median 296.1k impressions / 28 days), 100+ articles had median 345 citations vs 101 for fewer than 100 articles (**3.4×**). Middle third: 2.3×. Least visible third: 3.3× (6.5 vs 2). — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- Medians by Outrank articles on the site: under 30 → 5.5 citations (52 sites, 21% with zero); 30–99 → 18; 100–249 → 76; 250+ → 301. They warn: “sites that publish more also tend to have been around longer and hold more links” (articles and links correlate 0.79 inside their exchange). — same page.
- Visibility page mechanism: “If your site has a homepage and three product pages, there is nothing for them to pull.” — [AI visibility](https://www.outrank.so/ai-visibility). **THEIR HYPOTHESIS** as a universal rule; the 50-page floor above is the measurement.
- “The median cited site has 2.5% of its Google-visible pages quoted somewhere, and you cannot predict which.” — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).

**Format of the cited page. OBSERVED ON THEIR SITE. Shares change with the question and the engine. Do not collapse them into one “write listicles” rule.**

Mixed questions, 20 October 2026, 2,671 cited sources across ChatGPT, Perplexity, Gemini and Claude — [AI citation analyzer](https://www.outrank.so/ai-citations):

| Format | Share | Sources |
| --- | --- | --- |
| Listicles | 30% | 810 |
| Blog articles and guides | 29% | 785 |
| Comparisons and reviews | 14% | 380 |
| Wikipedia and research | 9% (8.6% on the case-study page) | 230 |
| Product and landing pages | 7% | 193 |
| Docs and help centers | 4% | 119 |
| Forums and social | 3% (2.9%) | 78 |
| Videos | 1% (1.3%) | 35 |
| Review platforms | <1% | 24 |
| News | <1% | 4 |

- “Listicles led for ‘best X’ and ‘alternatives’ questions, comparisons for ‘X vs Y’, and guides for ‘how to’.” — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- On 16 “best X” questions only, “73% of the sources they cited were listicles.” — [How to get into the listicles AI quotes](https://www.outrank.so/blog/get-into-listicles-ai-quotes).
- Engine mix on the 96-question set: Claude 94% blog content, Perplexity 85%, Gemini 74%, ChatGPT **17%**. ChatGPT’s cited mix on that page: product and landing pages 41%, docs 21%, Wikipedia and research 20%, guides 12%. — [AI citation analyzer](https://www.outrank.so/ai-citations).
- Classification method: known platforms by rule; everything else “classified by Claude from the URL, title and snippet.” API answers “can differ from the consumer apps.” — same page.

**Answer buried / answer-first. THEIR HYPOTHESIS, with one observed scarcity number.**

- “AI answers quote passages, not pages.” “Lead each section with a direct, complete answer in one or two sentences… Use the question as the H2. Define terms in one sentence.” — [Why ChatGPT skips your site](https://www.outrank.so/blog/why-chatgpt-skips-your-site).
- Observed scarcity they attach: ChatGPT “opened about 36 pages per answer and cited about 4.” — same page. That shows few pages survive, not that the first sentence is why.
- Blog checklist: “Put a direct answer in the first two to four sentences. That paragraph is what Google lifts for featured snippets and what AI assistants quote.” — [How to optimize blog posts](https://www.outrank.so/blog/optimize-blog-posts-seo). The snippet half is a Google habit; the AI half is not separately tested on these pages.
- They also quote Google’s SEO Starter Guide: no magical word count, no ideal number of headings, heading order “doesn't matter to Google Search.” — same page. So they recommend heading structure for extraction while saying Google Search does not score heading order.

**Query mismatch (the page answers the user’s words, not the search the assistant ran). OBSERVED ON THEIR SITE for the rewriting; matching titles and H2s to those words is THEIR HYPOTHESIS.**

- Their example: “best esignature tool for a small business” was searched as “best esignature tools for small business 2026 reviews.” — [Why ChatGPT skips your site](https://www.outrank.so/blog/why-chatgpt-skips-your-site).
- Peec AI, as they cite it: average ChatGPT search length doubled from about 6 words (October 2025) to about 12 (January 2026). A later August 2026 analysis: current year in **28.6%** of searches and `site:` in **23%**. — same page.
- Their own API log (GPT-6.1 Sol, 48 questions): **85%** of searches were `site:` on one brand’s site; on **9 of 16** “best X” and “alternatives” questions the first search already named brands. — same page and [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- Visibility page headline stat: **57%** of ChatGPT’s searches add “2026”, a year no question asked for. — [AI visibility](https://www.outrank.so/ai-visibility). This is a different cut from Peec’s 28.6%. Both are on Outrank’s site; they are not the same study.
- “79% of 111 sites already received machine-written queries” in their query fan-out study. — [Why ChatGPT skips your site](https://www.outrank.so/blog/why-chatgpt-skips-your-site).
- Fix they prescribe: put the rewritten words in “title, URL slug, H2s and first sentence.” “add ‘2026’ to a title only when the page is genuinely current.” — same page. No test that retitling changed citations.

**Headings. THEIR HYPOTHESIS, except where a heading is simply the on-page echo of a rewritten query.**

- “Use headings that state the question or decision. ‘What a commercial cleaning service includes’ tells a reader and a machine what follows; ‘Our approach’ tells neither.” — [AI SEO for small business](https://www.outrank.so/blog/ai-seo-for-small-business).
- Readable-page checklist: “One H1, then H2s and H3s in order with no skipped levels.” — [How AI reads your website](https://www.outrank.so/blog/how-ai-reads-your-website). They do not show that skipped levels reduce citations. Google, as they quote elsewhere, does not care about heading order for Search.

**Comparisons. OBSERVED as a cited format; writing one is THEIR HYPOTHESIS.**

- Comparisons and reviews were 14% of the 2,671 sources. “X vs Y” pages were only 1% of ChatGPT’s cited pages and 2.1% of Gemini’s in the buying-question scan, which was built from “best X for Y” prompts, so comparison pages were structurally rare. — [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).
- They want comparison facts in an HTML table, not an image, and the plain text to “say how you compare with the alternatives.” — [How AI reads your website](https://www.outrank.so/blog/how-ai-reads-your-website). **UNSUPPORTED** as a measured lift; it follows from the JS/image finding.

**Statistics and sources. UNSUPPORTED as an AI-citation cause. Stated as a trust rule.**

- “Link the original source for every statistic. Not the blog that quoted it.” — [How to optimize blog posts](https://www.outrank.so/blog/optimize-blog-posts-seo).
- “Sources for every number… Delete statistics you can't trace.” Also: do not change a page’s date without substantially changing the content, citing Google. — [SEO page content analysis](https://www.outrank.so/blog/seo-page-content-analysis).
- No Outrank experiment says “pages with statistics are cited more.”

**Quotations. Not found as a named cause.** No page reviewed recommends expert quotes, pull quotes, or citation of named people as a way to be cited. See Gaps.

**Entities. THEIR HYPOTHESIS, one checklist line, no count.**

- “Specific entities: products, places, certifications, materials, platforms” are listed under “structure that supports extraction,” next to a one-sentence definition, decision criteria, a Q&A, evidence, and a next step. — [AI SEO for small business](https://www.outrank.so/blog/ai-seo-for-small-business).
- Product pages should say “what you do, who it's for, what it costs and how you compare,” in the words a buyer would type. Taglines fail that test in the Linear example. — [How AI reads your website](https://www.outrank.so/blog/how-ai-reads-your-website).

**FAQ as visible content vs FAQ schema. Content: THEIR HYPOTHESIS. Schema: they say it does not change Google, and click-loaded FAQs are invisible.**

- “A FAQ section is still worth writing for readers and AI answers, just don't expect the dropdowns.” — [How to optimize blog posts](https://www.outrank.so/blog/optimize-blog-posts-seo).
- “Tabs, ‘load more’ sections and FAQs fetched on click” do not reach ChatGPT, Claude or Perplexity crawlers. — [How AI reads your website](https://www.outrank.so/blog/how-ai-reads-your-website). **OBSERVED** as a rendering limit via Vercel, not as a citation-rate test.
- Outrank’s own product says its articles include an FAQ. That is a product description, not a result. — [AI SEO for small business](https://www.outrank.so/blog/ai-seo-for-small-business).

**Freshness. OBSERVED as a property of lists ChatGPT cited, not as a controlled update test. They also warn against fake freshness.**

- Of 17,089 “best X” lists ChatGPT cited (23 Oct–23 Nov 2026): **74%** had “2026” in the title; **72%** of dated lists updated in the last 90 days; **98%** in the last year; only **0.6%** carried an older year. Median update: 47 days in one summary line, and “ChatGPT cited the freshest lists, updated a median of 32 days earlier. Google’s top 20 was the stalest at 119 days.” — [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).
- Their mechanism: “ChatGPT adds the current year to most of its searches, so a list without it in the title starts behind.” — same page. **THEIR HYPOTHESIS** linking the title-year share to the fan-out behavior.
- Ahrefs, as they cite it on the outreach page: in 750 “best” prompts, **79.1%** of cited lists had been updated in 2025, and 26% in the previous two months. — [How to get into the listicles AI quotes](https://www.outrank.so/blog/get-into-listicles-ai-quotes).
- Product claim, not a result: “Outrank spots articles that are slipping and rewrites them on schedule.” — [Get mentioned by LLMs](https://www.outrank.so/get-mentioned-by-llms).

### Inferences

- For a checklist, split “format the engines actually cited” (measured, and different per engine and per question type) from “write the answer in sentence one” (their editorial rule).
- Coverage has the cleaner on-site number: more articles, more citations, including after grouping by impressions. That still is not a randomized publishing test.
- A page can fail their content test by being a homepage of slogans and screenshots even when it is fully crawlable. That is the Linear example.

### Gaps

- No page reviewed tests quotations, named-entity density, statistic density, or FAQ blocks as citation predictors.
- They do not publish a word-count or heading-count threshold for AI citation. They reject word-count targets for Google.
- The fan-out study URL was not fetched, so the 57% vs Peec’s 28.6% conflict is noted but not resolved from the primary write-up.

## Which off-site causes do they treat as real?

### Takeaway

Outrank treats third-party “best X” lists and unlinked brand mentions as how a brand gets onto the shortlist, and backlinks as how the brand’s own site becomes visible enough to be cited. Reddit, YouTube, review sites, directories and Wikipedia appear in citation mixes at low single-digit shares in their own benchmark. They still recommend Reddit and YouTube using other companies’ studies, and they say ChatGPT in their October 2026 test read Reddit constantly and cited it never.

### Cited Findings

**Third-party listicles. OBSERVED ON THEIR SITE as what buying-question answers are built from. Position effects are associations. They print that caveat.**

- 91,493 ChatGPT answers to “best X for Y,” 23 Oct–23 Nov 2026: lists were **18%** of 962,127 sources, and **59%** of answers cited at least one. Ahrefs, December 2025, “counted a different way”: “best X” lists were **43.8%** of page types ChatGPT cited. — [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).
- Same buying questions, share of cited pages that are lists: Claude 60%, Perplexity 46%, Gemini 44%, Google top 20 33%, ChatGPT 30% in the 4-engine Listicle Hunt cut (64 sites, 4–23 Nov 2026). ChatGPT’s page-type mix there: brand or product page **47%**, independent list 17%, vendor’s own list 11%, directory or marketplace **5.3%**, “X vs Y” 1%, video 0.4%, forum or Reddit **0.3%**, single-product review 0.3%. Perplexity directories **13%**. Gemini forums/Reddit **7.5%**. — same page.
- When ChatGPT cited a list, the brand at each rank was named in the answer: #1 **63%**, #2 **66%**, #3 **60%**, then down to #10 **26%**. Independent-list #1: **72%**. Vendor-list #1 (publisher ranked itself first): **53%**, “below #2 and #3.” “ChatGPT reads the list and discounts the self-promotion.” — same page. Source: 173,554 answer–list pairs. Their caveat: “A brand named in the answer may also appear in other sources ChatGPT read. The position curve shows association with the list, not proof the list caused the mention.”
- **46%** of those lists were written by a company that sells in the category. Only **22%** were “open to a new entry.” Median list length 8 entries; 62% had 6–10. — same page.
- **85%** of pages cited by any of the four engines for the same buyer questions were cited by only one engine. “Only 151 pages were cited by all four… and 2% of AI-cited pages also ranked in Google’s top 20.” — same page.
- Earlier retrieval shift they cite via Peec: after ChatGPT’s August 2026 model change, listicles fell from **15.47% to 8.19%** of pages retrieved, while brand product pages rose to **16.39%**. Their line: “Lists get you considered; your own pages close.” — [How to get into the listicles AI quotes](https://www.outrank.so/blog/get-into-listicles-ai-quotes).
- Outreach method (pitch a fact, a screenshot, a free account) is **UNSUPPORTED** as a measured citation lift. It is a procedure. — same page.
- Paid placement: “For AI answers, the text of the mention is what gets read and quoted, whatever the link attribute.” Google still wants `rel="sponsored"` on paid links. “Paying for a spot on a low-quality list that nobody ranks or cites buys you nothing.” — same page. **THEIR HYPOTHESIS** that the mention text is sufficient; the Google rule is them quoting Google.
- Risk they cite, not their own experiment: Lily Ray, February 2026, “several well-known SaaS and B2B brands losing 34% to 49% of their Google visibility from mid-January, concentrated in blogs that leaned on self-ranked listicles. Google confirmed nothing.” — same page.
- Commercial offer in tension with the #1-discount finding: the mention product “puts you first when the article is a roundup” and “We guarantee every spot for 30 days: if it doesn’t stay at #1 or #2, your credits come back… We never promise the mention.” — [Get mentioned by LLMs](https://www.outrank.so/get-mentioned-by-llms) and [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).

**Backlinks and Domain Rating. OBSERVED ON THEIR SITE as a chain through Google, not as a direct citation dial.**

- Their chain: backlinks ↔ DR correlation **0.55** (150+ verified backlinks, median DR 30; under 10 backlinks, median DR 6). DR 30+ sites got **18×** the Google impressions of sites under DR 10, and **29×** the AI citations (median **100 vs 3.5**). Sites with 150+ verified links: **16×** the citations of sites with fewer than 10 (median 98 vs 6). — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- Once impressions are held constant, DR’s partial correlation is 0.12. So they do **not** treat DR as an independent citation cause.
- Third-party numbers they republish, which do not all agree with that “links work only through Google” reading:
  - Ahrefs 2025, 75,000 brands: “Brand web mentions correlate at **0.664** with brand visibility in Google AI Overviews, versus **0.218** for number of backlinks.” Branded anchor text, in a nearby line, “correlates at **0.527**.” — [Link building statistics](https://www.outrank.so/statistics/link-building).
  - Semrush 2025, 1,000 domains: domain authority score Pearson **0.65** with AI mentions; nofollow links 0.340 vs followed links 0.334. — same page.
  - SE Ranking 2025: sites with over 32,000 referring domains are **3.5×** more likely to be cited by ChatGPT than sites with up to 200. — same page.
  - Seer Interactive 2025: “Brands ranking on page 1 of Google show a ~0.65 correlation with LLM mentions, while backlinks showed weak or neutral impact.” — same page.
  - Ahrefs: of ChatGPT’s 1,000 most-cited pages that also rank in Google, **65.3%** sit on DR 81+ domains. — same page.
- Their listicle DR table complicates “only high DR gets cited.” Share of cited lists by DR, ChatGPT: DR 0–19 was **31%**, DR 80+ was **17%**. Perplexity leaned higher (DR 60–79 was 28%). — [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations). Domain Rating there is “Ahrefs-style estimates.”

**Brand mentions and digital PR / earned media. OBSERVED via studies they cite. “Place an article about the customer” is the product, not a published experiment.**

- They cite Muck Rack: “About **25%** of links cited by AI models come from journalistic sources,” from 1 million+ links (2026 update), and “Half of all AI responses include at least one citation of earned media” (July 2025, ChatGPT, Gemini, Claude). — [Link building statistics](https://www.outrank.so/statistics/link-building).
- OtterlyAI, March 2026, as they use it: brand websites **52.2%** of citations, news and media **20.3%**, social and video **5.54%**. — [Which social platforms AI cites](https://www.outrank.so/blog/social-platforms-ai-cites).
- News or press releases were **0.5%** of ChatGPT’s cited pages in the buying-question scan. — [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations). That is a different, narrower bucket than Muck Rack’s “journalistic sources,” and the prompts were recommendation prompts.
- Their service: “a full article on a DR 30+ blog with real Google traffic,” “a 250–350 word section about you,” “first place when the article is a roundup,” links re-checked 90 days. Scale plan cited at $899/month. — [Get mentioned by LLMs](https://www.outrank.so/get-mentioned-by-llms). **UNSUPPORTED** as an independent before/after. No page reviewed shows citation lift from one placed article.
- The phrase “digital PR” was not the label they used on the pages reviewed. The mechanism they do use is “other sites that write about you” plus earned-media studies.

**Reddit. Split, and they say so.**

- Their ChatGPT deep dive, 48 answers: **485** Reddit pages opened, **0** cited. Cite-if-opened rate for forums and Reddit: **0.0%** (494 opened in the table). “In our benchmark, **68 of the 69** Reddit citations came from Gemini.” FAQ answer: “Not directly, in our test… Reddit can shape what the model already knows about your brand, but the pages it links to are brand sites, docs and articles.” — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt). **OBSERVED ON THEIR SITE.**
- A July 2026 analysis they cite: Reddit was **71%** of non-brand domains ChatGPT searched with `site:`. — [Which social platforms AI cites](https://www.outrank.so/blog/social-platforms-ai-cites). So they treat Reddit as a place ChatGPT looks, not as a URL it links.
- OtterlyAI, 100 million+ citations, March 2026: Reddit **46.4%** of social citations, YouTube **31.8%**, LinkedIn 13%, Facebook 5%, X **0.3%**. Social is only ~5.5% of all citations. Reddit was 53.6–62.8% of social citations for ChatGPT and Perplexity. — same page. **OBSERVED** as a third-party study they adopt.
- Semrush, 248,000 cited Reddit posts: **80%** had fewer than 20 upvotes; **70%** fewer than 20 comments. — same page.
- What to do (answer ranking threads, disclose employment) is **THEIR HYPOTHESIS / UNSUPPORTED** as a lift. They do not show a brand that started being cited because of Reddit comments.

**YouTube. Small in their own benchmark. Larger inside Google’s AI features, via Otterly.**

- Videos were 1.3% of the 2,671 sources, and 0.4% of ChatGPT’s cited pages vs **3.2%** of Gemini’s in the buying-question scan. — [AI citation analyzer](https://www.outrank.so/ai-citations); [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).
- Otterly, as they report: YouTube is “over half” of social citations in AI Overviews and AI Mode, the only engines that cite timestamps. **94%** of YouTube citations were long-form; Shorts 5.7%; views/likes/subscribers “near-zero correlation”; **40.8%** of cited videos had under 1,000 views; **78%** of timestamped videos were cited more than once. — [Which social platforms AI cites](https://www.outrank.so/blog/social-platforms-ai-cites).
- Their product includes “Relevant YouTube videos integrated into articles.” — [AI visibility](https://www.outrank.so/ai-visibility). **UNSUPPORTED** as a citation cause. Embedding is referred to a separate SEO article that was not reviewed as an AI-citation study.

**Wikipedia. OBSERVED as a slice of what gets opened and cited. No “create a Wikipedia page” program.**

- “Wikipedia & research” was 8.6–9% of cited sources in the 96-question benchmark (230 sources). ChatGPT opened 547 such pages and cited **6.4%** of them. — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- They also cite Semrush (325,000 prompts, Jan–Feb 2026) ranking LinkedIn as the second most cited domain in ChatGPT Search, AI Mode and Perplexity, “ahead of Wikipedia, YouTube and every major news publisher.” — [Which social platforms AI cites](https://www.outrank.so/blog/social-platforms-ai-cites).
- They do not, on the pages reviewed, tell brands to seek a Wikipedia article. Wikidata/sameAs repair appears in other vendors’ GEO writing, not in these Outrank pages.

**Review platforms. Rare in their citation counts.**

- Review platforms: 24 of 2,671 sources, under 1%. ChatGPT’s opened-vs-cited table does not break them out separately from comparisons. Single-product reviews were 0.1–1% of cited pages by engine in the buying-question scan. — [AI citation analyzer](https://www.outrank.so/ai-citations); [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).
- They still say to “keep an eye on the review sites and threads that shape the rest of the answer.” — [How to get into the listicles AI quotes](https://www.outrank.so/blog/get-into-listicles-ai-quotes). **THEIR HYPOTHESIS.** Their own ChatGPT log says the model checks brand pages after it has already named brands.

**Directories.** See the local section. In the buying-question page-type table they are 5.3% (ChatGPT) to 13% (Perplexity) of cited pages. That is **OBSERVED** for software/services recommendation prompts, not a directory-submission test.

### Inferences

- Off-site, the cause they treat as real for **being named** is presence on lists and in mentions the assistant retrieves before it writes the shortlist. The cause they treat as real for **the brand’s URL being the citation** is Google visibility of the brand’s own pages.
- Reddit is a research surface in their ChatGPT log and a citation surface mainly for Gemini, in their data. Recommending “post on Reddit” as a ChatGPT citation tactic contradicts their own cite-rate of zero.
- Their sales page (be #1 on a placed roundup) and their November study (vendor #1 is discounted; independent #1 is named more often) are not the same claim. The study is the one with a denominator.

### Gaps

- No controlled test that earning one list placement, one digital-PR hit, or one Reddit thread changed citation rate.
- Wikipedia is a measured source type, not a recommendation with a method.
- “Digital PR” as a named workstream is not how they title the advice. Journalistic citations are imported from Muck Rack.

## How do they weigh the brand’s own site versus pages other people wrote?

### Takeaway

They want both, and their numbers say the mix depends on the assistant. Across four engines, other people’s blog pages are most of the links. ChatGPT, in their October 2026 logs, mostly cites the brand’s own product, pricing and docs pages, after it has already decided which brands to look up. They never claim a single percentage split that applies to every engine.

### Cited Findings

- Product statement, equal billing: “Two things: your own pages that answer the questions people ask, and other sites that write about you.” — [Get mentioned by LLMs](https://www.outrank.so/get-mentioned-by-llms). Repeated on [AI visibility](https://www.outrank.so/ai-visibility) as “nothing of yours to quote” and “nobody else references you.”
- Four-engine link mix, 96 mixed questions: **74%** blog content written as listicles, guides or comparisons; **7%** product and landing pages. — [AI citation analyzer](https://www.outrank.so/ai-citations).
- ChatGPT exception, same benchmark: **17%** blog content; product and landing pages **41%**; docs **21%**. Deep dive cite-if-opened: product and pricing **60%** (82 of 136), docs **26%**, guides **22%**, comparisons **6.8%**, Wikipedia and research **6.4%**, listicles **1.5%**, Reddit **0%**. “85% of its searches were `site:` searches on one brand’s own domain.” “It builds the shortlist from memory, then checks each brand’s pages.” GPT-5.4 on the same questions cited 27 listicles; GPT-6.1 Sol cited 1. — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- Buying questions, where lists should dominate, ChatGPT still cited brand or product pages as **47%** of pages, against 17% independent lists and 11% vendor lists. Claude and Gemini “cited vendors’ own lists far more than ChatGPT did.” — [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).
- Their explicit weighting for self-made lists: “A spot on a third-party list carries more weight than ranking yourself.” Vendor #1 named 53% vs independent #1 named 72%. — same page.
- Otterly split they adopt: own-site-like “brand websites” 52.2%, “news and media” 20.3%, social 5.5%. — [Which social platforms AI cites](https://www.outrank.so/blog/social-platforms-ai-cites). “Brand websites” is Otterly’s bucket, not proof the brand’s blog beat third-party blogs.
- Overlap: in 96 questions, no page was cited by all four assistants. Pairwise overlap of cited pages averaged 1.6% (ChatGPT–Claude) to 7.4% (Gemini–Perplexity). “There is no single page that wins ‘AI search’.” — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- What predicts whether **the customer’s domain** is cited, in the 200-site study, is visibility and volume of that domain (impressions 0.80, articles 0.53, backlinks 0.40). That study does not score third-party mention volume. The 0.664 mention correlation is Ahrefs on AI Overview **brand visibility**, a different outcome. — [Link building statistics](https://www.outrank.so/statistics/link-building).

### Inferences

- A checklist that only audits the brand’s site matches their ChatGPT “close the answer” step and their 200-site predictors. It misses the shortlist step they describe for recommendation questions, which is other people’s lists and mentions.
- A checklist that only chases listicles mismatches their ChatGPT cite-if-opened rates (listicles 1.5%, product pages 60%) and the post-August 2026 retrieval shift they cite.
- They do not publish a weight such as “70% on-site / 30% off-site.” Any such ratio would erase the engine split they keep repeating.

### Gaps

- They do not measure, for the 200 sites, how many third-party mentions each brand had. Own-site predictors and off-site format shares live in different studies and cannot be partialled against each other from the published tables.
- “From memory, then checks the brand’s site” is their reading of `site:` searches that already name brands. They do not show the training-data or mention source that put the name in the first query.

## What do they say about local businesses, Google Business Profile, reviews, and directories?

### Takeaway

Local pages are a Google Maps and Business Profile playbook. AI answers are mentioned as an extra place online businesses get found, and as something to track. They do not publish a study in which GBP completeness, review count, or directory listings predict ChatGPT or Perplexity citations. Their listicle sample “mostly software and services” may not describe local businesses, and they say so.

### Cited Findings

- They separate the job by business type. Storefront: customers are in “Google Maps and local results”; most important page is the Google Business Profile. Online-only: “Organic results and AI answers”; most important pages are “product, category and guide pages.” — [SEO for small business](https://www.outrank.so/blog/seo-for-small-business).
- GBP instructions are Google’s local-ranking factors, not an AI-citation result: “Google says local results are based mainly on relevance, distance and prominence.” Complete the profile; do not stuff the business name, or the profile “could result in the suspension.” — same page and [How to rank on Google](https://www.outrank.so/blog/how-to-rank-on-google).
- Local AI section: “Local businesses win AI and map visibility through the same signals that win local search, plus clear, citable pages.” GBP “feeds Google's local results and maps, and it is the most structured description of your business Google has.” Then: consistent NAP, one real page per service, answer pages that “open with a direct answer,” and manual checks of who ChatGPT, Perplexity and AI Mode name. “Dozens of near-identical city pages are doorway pages.” — [AI SEO for small business](https://www.outrank.so/blog/ai-seo-for-small-business). The “same signals” sentence is **THEIR HYPOTHESIS**. No citation count by GBP field is given.
- They do not operate GBP: “Outrank covers content, backlinks and AI visibility tracking; profile and review management needs a separate local SEO tool.” — same page.
- Reviews, consumer surveys they cite, not citation rates. BrightLocal Local Consumer Review Survey 2026, 1,002 US adults: **47%** won’t use a business with fewer than 20 reviews; **74%** “only care about reviews from the last three months”; **68%** only use businesses rated four stars or more; **89%** expect a response. — [SEO for small business](https://www.outrank.so/blog/seo-for-small-business).
- Restaurants: “Yelp, Tripadvisor, OpenTable and Facebook reviews show up for your name in Google and feed AI summaries; BrightLocal found **82%** of consumers read AI-generated review summaries.” — [Restaurant SEO](https://www.outrank.so/blog/restaurant-seo). That is people reading Google’s review summary, not a model citing the restaurant’s site. **OBSERVED** as a consumer stat they attach to listings. Mechanism “feed AI summaries” is **THEIR HYPOTHESIS** unless BrightLocal measured the summaries’ sources; Outrank does not show that method.
- Directories: claim GBP, Bing Places, Apple Business Connect, “your industry’s main directory,” and Facebook; keep NAP identical. Then: “A few relevant local links do more than hundreds of directory listings.” — [SEO for small business](https://www.outrank.so/blog/seo-for-small-business). **UNSUPPORTED** as an AI-citation comparison. It is their local-SEO opinion.
- A directories file on their site lists Google Business Profile, Yelp, Trustpilot, BBB, Bing Places, Tripadvisor and others as submission targets, last checked 2026-10-31. — [directories.csv](https://www.outrank.so/directories/directories.csv). Inventory, not a citation study.
- In the buying-question scan, “directory or marketplace” was 5.3% of ChatGPT cited pages and 13% of Perplexity’s. Sample caveat: “mostly software and services… Consumer products, local businesses and other languages may look different.” — [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).

### Inferences

- For a local audit, Outrank gives a Maps checklist (GBP, NAP, reviews, one page per real service) and then the same answer-page rules as everyone else. They do not claim the Maps checklist is why ChatGPT names a plumber.
- Review velocity is argued from what customers do, not from what answer engines cite. Their own multi-engine benchmark puts review platforms under 1% of cited sources.

### Gaps

- No local-business case with AI citation counts was in the case-study material reviewed. AIApply is job-search SaaS; Moonb is a creative agency.
- No measurement of whether Google review text is quoted by ChatGPT or Perplexity.

## Which recommendations are backed, and which are unsupported?

### Takeaway

Backed, with a denominator and a caveat, are: Google impressions and the number of visible pages, publishing volume at a given visibility level, Domain Rating and backlinks acting through that visibility, the format mix of cited URLs, list position as an association, crawler behavior as the bot owners and Vercel describe it, and the evidence that llms.txt and special AI schema are not what Google uses. Customer citation totals are Ahrefs snapshots after a bundle of publishing and links, not before/after proof. Answer-first writing, FAQ blocks, entity stuffing, Bing sitemaps, Reddit posting, YouTube embeds, and GBP-for-AI are advice.

### Cited Findings

**Backed by their own study or a study they cite with a number**

- Impressions 0.80; under-50-page floor; 3.4× articles at similar visibility; DR 30+ median 100 citations vs 3.5 under DR 10; partial DR 0.12. Caveats printed. — [How to get cited by ChatGPT](https://www.outrank.so/case-studies/how-to-get-cited-by-chatgpt).
- Format shares, ChatGPT open-vs-cite rates, Reddit cited 0 of 485, 85% `site:` searches. Limits: API, one day, classifier is a model. — same page and [AI citation analyzer](https://www.outrank.so/ai-citations).
- List position curve, vendor-#1 discount, freshness of cited lists, 22% of lists open. Caveat: association, buying questions only, mostly English software and services, model classification. — [Listicles and AI citations](https://www.outrank.so/case-studies/listicles-ai-citations).
- llms.txt ignored by Google and uncorrelated in Ahrefs and SE Ranking studies they cite. — [llms.txt generator](https://www.outrank.so/seotools/llms-txt-generator).
- Bot tokens: what each disallow does, from OpenAI, Google, Perplexity, Anthropic docs. — [Technical SEO best practices](https://www.outrank.so/blog/technical-seo-best-practices).
- JS not executed, from Vercel. — [How AI reads your website](https://www.outrank.so/blog/how-ai-reads-your-website).
- Mention correlation 0.664 vs backlinks 0.218, Ahrefs, for AI Overview brand visibility. Not their experiment, and not the same metric as “pages cited.” — [Link building statistics](https://www.outrank.so/statistics/link-building).

**Their cases: real Ahrefs counts, not causal proof**

- AIApply: 1,368 AI citations across 271 pages (Ahrefs, September 2026). Assistant slice shown is 608 of 1,368: AI Mode 179, Perplexity 157, AI Overviews 114, Gemini 87, ChatGPT **45**, Copilot 26. 331 articles and 287 verified backlinks since March 2024. Clicks +44% (188,390 → 270,592, May–July 2025 vs 2026). They write: “we cannot show a before-and-after for its first year.” Quote from Aidan Cramer is about being picked up in AI answers, not a citation rate. — [AIApply case study](https://www.outrank.so/case-studies/aiapply) and [AI visibility](https://www.outrank.so/ai-visibility).
- Moonb: DR 22 (June 2025) → 43 (September 2026); 2,213 citations across 165 pages; 367 articles; 336 backlinks. Shown slice 1,709 of 2,213: Perplexity 529, AI Mode 368, Copilot 357, Gemini 282, AI Overviews 170, ChatGPT **3**. Clicks 1,409 (July 2025) → 4,980 (January 2026). — [Moonb case study](https://www.outrank.so/case-studies/moonb). ChatGPT is almost absent. The case shows the bundle moved DR, clicks, and Ahrefs’ citation counter together.
- Outrank’s own site, on the visibility page: 1,239 citations, 73 pages; ChatGPT **4**. — [AI visibility](https://www.outrank.so/ai-visibility).
- Case-study index says charts use customer Search Console, and “Domain Rating and AI citation counts come from Ahrefs, which we do not control.” — [Case studies](https://www.outrank.so/case-studies).

**Unsupported or hypothesis-only, relative to citation outcomes**

- Answer in the first two sentences; question H2s; one-sentence definitions; entity lists; “link every statistic”; visible FAQ; Article schema; LocalBusiness schema “helps machines interpret.”
- Submit a Bing sitemap; allow bots and you will be cited; integrate a YouTube video; pitch list owners; be #1 on a sponsored roundup (their later data says vendor #1 is discounted).
- GBP completeness, review count, and directory NAP as causes of assistant citations.
- Daily publishing “compounds” into citations as a guarantee. The article-count correlation is the backed part; the autopilot promise is not.
- “AI assistants care about whether a page answers the question well, not about who typed it.” — [Get mentioned by LLMs](https://www.outrank.so/get-mentioned-by-llms). They also cite Orbit Media 2026: **92.4%** of content marketers use AI for blogging, and AI use “shows no correlation with stronger results.” — [AI SEO for small business](https://www.outrank.so/blog/ai-seo-for-small-business). Those two lines are about content production, not citation.

### Inferences

- Use their correlation table and the engine-specific format tables as the checklist’s evidence column. Use the writing rules as hypotheses to test on a given site, not as findings.
- A before/after citation claim in the style of “Outrank caused 1,368 citations” overstates the case studies. The honest version is: after a long run of articles and links, Ahrefs counted that many citations, mostly not ChatGPT, with no pre-period citation baseline.
- Where their marketing and their November listicle study disagree, the study is the one that names the denominator and the caveat.

### Gaps

- No page reviewed is a pre-registered test of one change (rendering, a list placement, a GBP field, an FAQ, a statistic) against citation rate.
- Several linked studies were not opened in full: the query fan-out write-up, “does page speed affect AI SEO,” “what ChatGPT reads when someone asks if you’re any good,” and the Ahrefs/Otterly/Muck Rack originals. Figures above are as Outrank states them.
- Outrank’s blog posts dated 19 October 2026 are marked “Written with Outrank” on at least the small-business AI SEO page. Advice on those posts is still their published position, but it is generated marketing content, not the October–November datasets.
