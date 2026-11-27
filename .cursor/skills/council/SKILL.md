---
name: council
description: >-
  Coordinates the orchestrator, product owner, developer, reviewer, and tester.
  The orchestrator links them: product vision first, then Developer, Reviewer,
  and Tester in separate contexts in parallel, then consolidation.
  Use when the user asks for a council, an orchestrator, an independent review,
  a multi-agent review, or a second opinion on a complex task.
---

# Council

You are the parent. Run the Orchestrator procedure in `.cursor/agents/orchestrator.md`. You do not treat one agent's answer as the result.

The Orchestrator links five roles. The Product Owner holds the finished behavior. Developer, Reviewer, and Tester each work in a separate context and must not see one another's output.

## 1. Product vision first

Launch `product-owner` alone, in its own context, before the other roles. Pass the user goal, the constraints below, and the files in scope. Do not pass another role's conclusions.

Read `.cursor/agents/product-owner.md` and use that subagent. If the runtime cannot select `product-owner`, use a general-purpose subagent and paste only the Product Owner instructions.

If the Product Owner reports that the vision is missing, stop. Ask the user the open product questions. Do not invent a product. Do not launch Developer, Reviewer, or Tester to build one.

## 2. Shared brief

Write one brief from the Product Owner's vision, end state, acceptance, and out of scope. Use the same brief for Developer, Reviewer, and Tester. Include only:

- Goal
- Constraints
- Files in scope
- Definition of done (the Product Owner's acceptance criteria)

Do not put another agent's verdict, a draft conclusion, or hints about what to find in the brief.

## 3. Delegate the three build roles in parallel

Launch all three at once. Each task gets its own context. Pass the shared brief plus that role only.

Prefer the project subagents `developer`, `reviewer`, and `tester` (`.cursor/agents/`). If the runtime cannot select those names, use a general-purpose subagent and paste only that role's instructions from the matching agent file. Do not paste the other roles.

Each specialist's model is set only in that agent's YAML frontmatter (`model` in its own file under `.cursor/agents/`). The Orchestrator and the Product Owner have their own `model` fields too. Change one agent's model there without changing the others. Do not keep a shared model list in this skill.

Ask Developer, Reviewer, and Tester to return Summary, Findings, Risks, and Open questions.

## 4. Constraints on every task

- Stay inside this repository. Do not read, write, list, or search outside the repository root.
- No destructive or irreversible commands (`git reset`, `git clean`, force push, `rm -rf`, `chmod` of secrets, and similar). Ask the user before any command that deletes data or rewrites history.
- No credential access without explicit user approval. Do not read or print `.env` secrets, tokens, or private keys.
- Do not commit, push, or change git config unless the user explicitly asks.

## 5. Wait

Wait until Developer, Reviewer, and Tester all return. Do not show one agent another's output. Do not start a follow-up that feeds one role's conclusions into another before you consolidate.

## 6. Parent consolidates

The parent writes the consolidation, following `.cursor/agents/orchestrator.md`. Required sections:

- **Shared brief** — goal, constraints, files in scope, definition of done.
- **Product end state** — the Product Owner's finished behavior and acceptance, in their words.
- **Per-agent summary** — Developer, Reviewer, and Tester, each in their own words.
- **Agreements** — points where independent results match the end state and each other.
- **Disagreements** — attribute who said what. Do not smooth a conflict into a single voice.
- **Decision and next step** — your call. Name who owns the next step.
- **Residual risks** — anything still unverified, disputed, or outside the stated vision.

Do not rubber-stamp one agent. The Product Owner does not implement. The Developer does not review its own work as the final word. A review or a test pass is evidence, not the decision. If the code and the Product Owner's end state disagree, keep that disagreement visible.
