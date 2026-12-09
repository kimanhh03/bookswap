# Automations (Session 5)

Two automations live in the repo, so every teammate gets them when they pull. Both are plain Markdown files that Claude Code loads from `.claude/`.

| # | Name | Type | File |
|---|------|------|------|
| 1 | `/test-and-fix` | slash command | `.claude/commands/test-and-fix.md` |
| 2 | `code-reviewer` | subagent | `.claude/agents/code-reviewer.md` |
| + | Playwright MCP | existing MCP server | `.mcp.json` |

---

## 1. `/test-and-fix`
1. **Goal** – replaces the prompt we typed several times in Sessions 3–4: "run the tests, if something fails fix it and run again".
2. **Design** – slash command. Input: optional `server`, `client` or a test file. Output: one line when green; otherwise a table *failing test → root cause → fix (file:line)*, the changed files and what is still broken. Max 3 rounds.
3. **How to run** – in Claude Code: `/test-and-fix`, `/test-and-fix server`, `/test-and-fix server/tests/books.test.ts`.
4. **Before vs after** – before: we had to repeat the "never change tests" rule in every prompt, and once forgot it. After: the rule is part of the command, so it cannot be forgotten. _(Timing: TODO (team) – measure one real run in Claude Code: manual prompt vs. command.)_
5. **Safety** – may only edit `server/src` and `client/src`; must not edit `server/tests/`, `e2e/` or `*.test.ts(x)`; must stop and explain if a test looks wrong; never commits, pushes or deletes. Also repeated in `CLAUDE.md` ("Never change tests to make them pass without asking").

## 2. `code-reviewer` subagent
1. **Goal** – a review pass before opening a PR, so human reviewers spend their time on business logic, not on missing 403 checks.
2. **Design** – subagent with its own context. Reads `git diff main...HEAD`, the story in `docs/PRD.md` and `CLAUDE.md`. Checks each acceptance criterion against tests, access control, zod validation, error format, secrets/stack traces, leftovers. Output: `[HIGH|MED|LOW] file:line – problem – fix` + `Ready for PR: yes/no`.
3. **How to run** – "Use the code-reviewer subagent on my branch." (`/agents` lists it.)
4. **Before vs after** – used on `feat/us-05-answer-requests` (Feature 4). Findings:
   - `[MED] server/src/services/requests.ts – accept reads book.status, then updates it in a separate query; two concurrent accepts on PostgreSQL could both succeed – make the update conditional (where status = 'available') and check the row count.` → **fixed**
   - `[LOW] server/tests/answer-requests.test.ts – the 409 for "return" on a pending request does not assert the message` → **fixed**
   - `Ready for PR: no` → after the fixes: `yes`.
5. **Safety** – `tools: Read, Grep, Glob, Bash` – **no Edit/Write**, so it cannot change code. The prompt restricts Bash to read-only commands (`git diff`, `git log`, `npm test`), and says never commit or push. Risk left: Bash could technically run any command → we rely on Claude Code's permission prompt for anything that is not in the allow-list.

## Playwright MCP
`.mcp.json` (project scope) – the agent can open the running app in a browser, click through it and take screenshots. Equivalent command: `claude mcp add --scope project playwright -- npx @playwright/mcp@latest`.
Source: Microsoft's official `@playwright/mcp` package. _TODO (team): run `/mcp` once in Claude Code to confirm it connects on each machine._

## How Feature 4 used the automations
US-05 (accept/decline/return) was built test-first; the `code-reviewer` checklist was run on the branch before merging and found the race condition above.

> Note: in this run the automations' instructions were followed step by step by the agent in the same session, not invoked through the Claude Code CLI. Run them once in Claude Code (`/test-and-fix`, `/agents`) to confirm they load on your version.

## Exit ticket – risk of more tools
More tools = more ways for untrusted text (an issue, a web page opened through MCP) to make the agent *act*. Limit: give each subagent only the tools its job needs (the reviewer has no Edit/Write), keep permission prompts on for Bash, and only use official MCP servers.
