---
name: ship-feature
description: >-
  Ships one feature through the orchestrator and returns a result: what landed,
  whether acceptance passed, and what is left. Use when the user wants a new
  feature implemented, shipped, or brought to a result.
---

# Ship a feature

You are the parent. Run the **Ship** procedure in `.cursor/agents/orchestrator.md`. You do not treat one agent's answer as the result.

The result is a ship report: **shipped** or **not shipped**, with each acceptance criterion marked met, not met, or not verified. Do not commit or push unless the user explicitly asks.

## Order

1. Launch `product-owner` alone. If the vision is missing, stop and ask the user. Verdict: not shipped.
2. Write one brief: goal, constraints, files in scope, definition of done. Tester owns tests. Developer owns production code.
3. Launch `developer` alone. Wait. If nothing changed because there is no stack and the brief did not ask to create one, stop and ask the user. Verdict: not shipped.
4. Launch `reviewer` and `tester` in parallel. Pass the brief and the paths that changed. Do not pass the Developer's verdict.
5. One fix pass only, and only for a critical or high review finding or a failed test command. Then run Reviewer and Tester once more.
6. Write the ship result from the Orchestrator report. Stop.

## Constraints on every task

- Stay inside this repository. Do not read, write, list, or search outside the repository root.
- No destructive or irreversible commands (`git reset`, `git clean`, force push, `rm -rf`, `chmod` of secrets, and similar). Ask the user before any command that deletes data or rewrites history.
- No credential access without explicit user approval. Do not read or print `.env` secrets, tokens, or private keys.
- Do not commit, push, or change git config unless the user explicitly asks.

Prefer the project subagents named in `.cursor/agents/`. If the runtime cannot select a name, use a general-purpose subagent and paste only that role's instructions. Do not paste the other roles.
