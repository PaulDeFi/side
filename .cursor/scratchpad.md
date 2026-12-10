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
- [x] Add root `AGENTS.md` and `CLAUDE.md` so a new session loads the council
- [x] Add a Ship procedure on the orchestrator and `.cursor/skills/ship-feature/SKILL.md`

## Executor's Feedback or Assistance Requests

No existing in-repo agent, skill, or rule convention was present, so these files use the requested Cursor project-subagent and skill layout. No application stack was invented. Nothing outside the repository was read or written. No commit, push, package install, or server start.

Model frontmatter was checked against the Cursor subagent docs (`https://cursor.com/docs/subagents`, field name `model`) and the models reference (`https://cursor.com/docs/models-and-pricing`, plus the Claude Opus 4.8, Gemini 3.1 Pro, and Composer 2.5 model pages). Written IDs: Developer `claude-opus-4-8[effort=high]` (Anthropic), Reviewer `gemini-3.1-pro` (Google), Tester `composer-2.5[fast=true]` (Cursor). Session slugs `claude-opus-4-8-thinking-high`, `gpt-5.6-sol-medium`, and `composer-2.5-fast` were not used; the subagent docs take a base model ID plus bracket parameters (`effort`, `fast`) instead of those suffixes.

Added the Product Owner at `gpt-5.6-sol` (the model ID shown in the subagent docs) and the Orchestrator at `composer-2.5[fast=false]` (the documented standard Composer variant). Each ID is only in that agent's frontmatter. No product vision was invented. The user can confirm the two new roles before treating the council as settled.

## Lessons

- Stay inside the repo; do not run destructive commands or open credentials without explicit approval.
- The council files are not enough on their own. A new session loads `AGENTS.md` at the repo root. That map points at the council skill and the orchestrator. `CLAUDE.md` only imports `AGENTS.md`.
- Council runs Developer, Reviewer, and Tester in parallel, so it cannot ship: review and tests need the change first. Ship is a separate procedure on the same orchestrator: Product Owner, then Developer, then Reviewer and Tester on the changed paths, then one fix pass, then a shipped or not-shipped result.
