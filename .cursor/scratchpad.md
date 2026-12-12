# Scratchpad

## Background and Motivation

The repository had no application source, no `AGENTS.md`, no `.cursor` rules, and no existing agents or skills. The only pre-existing path was a non-project `.npm` cache directory; it was left untouched. This setup adds a reusable in-repo council: Developer implements, Reviewer reviews, and Tester verifies, each in a separate context. The parent agent writes one shared brief, waits for all three, and consolidates. Separate contexts matter so no agent can treat another agent's conclusion as evidence or rubber-stamp its own work.

The Orchestrator links those three roles to a Product Owner. The Product Owner holds the vision and how the finished product should behave. There is still no product vision written in the repo, so the Product Owner must say when it is missing instead of inventing one. The Orchestrator asks the Product Owner first, then briefs Developer, Reviewer, and Tester in parallel, then consolidates against that end state.

## Key Challenges and Analysis

- The repo does not declare a language or test runner. Agent instructions tell each role to discover the stack from manifests in the repo at runtime instead of assuming one.
- Review stays independent only if briefs contain the goal and constraints, not another agent's output, and if the parent waits for all three before consolidating.
- Safety is the same in every role file and in the council skill: repository boundary, no destructive commands, no credential access without explicit approval.
- The Product Owner runs before the build roles. Their acceptance criteria become the definition of done. If they report that no vision exists, the Orchestrator stops and asks the user.

## High-level Task Breakdown

1. Inspect the repository for layout and existing Cursor conventions.
2. Add `.cursor/agents/developer.md`, `.cursor/agents/reviewer.md`, and `.cursor/agents/tester.md`.
3. Add `.cursor/skills/council/SKILL.md` with the parallel-delegate and parent-consolidation contract.
4. Record the setup in this scratchpad.
5. Add `.cursor/agents/product-owner.md` for the finished behavior and acceptance criteria.
6. Add `.cursor/agents/orchestrator.md` to link the Product Owner with Developer, Reviewer, and Tester.
7. Point `.cursor/skills/council/SKILL.md` at that order: vision first, then the three build roles in parallel, then consolidation.

Success for this setup: the five agent files and the council skill exist, use the same role names and safety rules, and the Orchestrator consolidates against the Product Owner's end state. Developer, Reviewer, and Tester still report Summary, Findings, Risks, and Open questions.

## Project Status Board

- [x] Create `.cursor/agents/developer.md`
- [x] Create `.cursor/agents/reviewer.md`
- [x] Create `.cursor/agents/tester.md`
- [x] Create `.cursor/skills/council/SKILL.md`
- [x] Record this workflow setup in `.cursor/scratchpad.md`
- [x] Create `.cursor/agents/product-owner.md`
- [x] Create `.cursor/agents/orchestrator.md`
- [x] Update `.cursor/skills/council/SKILL.md` so the Orchestrator links the roles

## Executor's Feedback or Assistance Requests

No existing in-repo agent, skill, or rule convention was present, so these files use the requested Cursor project-subagent and skill layout. No application stack was invented. Nothing outside the repository was read or written. No commit, push, package install, or server start.

Model frontmatter was checked against the Cursor subagent docs (`https://cursor.com/docs/subagents`, field name `model`) and the models reference (`https://cursor.com/docs/models-and-pricing`, plus the Claude Opus 4.8, Gemini 3.1 Pro, and Composer 2.5 model pages). Written IDs: Developer `claude-opus-4-8[effort=high]` (Anthropic), Reviewer `gemini-3.1-pro` (Google), Tester `composer-2.5[fast=true]` (Cursor). Session slugs `claude-opus-4-8-thinking-high`, `gpt-5.6-sol-medium`, and `composer-2.5-fast` were not used; the subagent docs take a base model ID plus bracket parameters (`effort`, `fast`) instead of those suffixes.

Added the Product Owner at `gpt-5.6-sol` (the model ID shown in the subagent docs) and the Orchestrator at `composer-2.5[fast=false]` (the documented standard Composer variant). Each ID is only in that agent's frontmatter. No product vision was invented. The user can confirm the two new roles before treating the council as settled.

## Lessons

- Stay inside the repo; do not run destructive commands or open credentials without explicit approval.
- Playwright `devices["iPhone SE"]` is WebKit; this VM has Chrome, not Playwright Chromium. Use Chromium viewports + `channel: "chrome"`.
- Do not persist `EMPTY_DRAFT` to localStorage before hydrating: React Strict Mode remount then wipes `hasPhoto`.
- `locator.isVisible({ timeout })` does not wait reliably; click the cookie banner with `click({ timeout })`.

## Notre Conte de Noël (2026-12-11)

Cadrage appliqué : 24 h scénario, clôture 21/12 23h59, Express 22–23, livraison avant 24/12 12h, garantie + 1 retouche, photos 30 jours après livraison, marque validée. PR #5 ouverte. E2E mobile 6/6 + Lighthouse accueil verts. CI GitHub Actions + smoke `SITE_URL` ajoutés. Ne pas merger depuis l'agent.

## Parité notrefilmdenoel (2026-12-11)

Branche `cursor/parcours-parite-94a4` depuis `cursor/qa-prod-500-94a4` (PR #9 pas mergée). 12 destinataires, bugs P0, portraits, chapitres, cadeau/bon/pack, relances, PayPal/Klarna. Ne pas merger.

## iPhone prod (2026-12-12)

Branche `cursor/iphone-prod-94a4` depuis `main` `91b149a`. Huit points iPhone + précision point 1 (souvenir, pas Qui est qui). Ne pas merger.

### Project Status Board

- [x] Séparer Qui était là ? / Que s'est-il passé ? (rire-what), chips couple, Continuer sur chaque page
- [x] Flag off : upsells + destinataires hors couple
- [x] Crops ≥512, Nano Banana Pro, identité
- [x] Affiche couple deux personnes, titre Prénom1 & Prénom2
- [x] Prénoms : Votre prénom / conjoint(e)
- [x] Une photo de couple + 2e optionnelle ; Qui est qui à 2 visages
- [x] Variante F retirée ; hero vidéo + poster (mp4 à fournir)
- [ ] Tests + PR + CI vert

### Executor's Feedback

Hero mp4s absents : fallback still. Budget 0,45 vs 0,25 : ne pas changer MAX_PREVIEW_COST_USD.
