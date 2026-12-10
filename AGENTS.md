# side-business

This repository is a side project. It has no application source yet. The harness is the council under `.cursor/`.

`CLAUDE.md` imports this file. Edit the map here.

## Start here

1. Read this file. Do not invent a product, a user, or a stack.
2. To ship a feature and get a result, follow [Ship a feature](.cursor/skills/ship-feature/SKILL.md). The parent runs the Ship procedure in [Orchestrator](.cursor/agents/orchestrator.md).
3. The Product Owner goes first, alone. If no vision is written in the repo or in the user's request, stop and ask the user. The result is not shipped.
4. The Developer implements that brief. Reviewer and Tester then check the changed paths, in parallel, without the Developer's verdict. One fix pass is allowed for a blocking finding. The parent writes shipped or not shipped.
5. For an independent second look with no build order, follow [Council](.cursor/skills/council/SKILL.md) instead.

## Council

| Role | File | Job |
| --- | --- | --- |
| Orchestrator | `.cursor/agents/orchestrator.md` | Links the roles. Does not implement, review, or test. |
| Product Owner | `.cursor/agents/product-owner.md` | Finished behavior and acceptance. Does not implement. |
| Developer | `.cursor/agents/developer.md` | Implements the brief. |
| Reviewer | `.cursor/agents/reviewer.md` | Reviews against the brief. Does not see the Developer's notes. |
| Tester | `.cursor/agents/tester.md` | Verifies observable behavior. |

Each role's model is set only in that file's frontmatter.

## Limits

- Read and write only inside this repository.
- Do not run destructive git commands, force-push, or delete data unless the user explicitly asks.
- Do not read or print `.env` secrets, tokens, or private keys unless the user explicitly asks.
- Do not commit, push, or change git config unless the user explicitly asks.
- Passed checks count only for the revision and environment that ran them. There is no product check command until the stack exists.
