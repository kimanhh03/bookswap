# Lab 05 notes – Extending your agent

## Part A – Repetition we found
| Task we asked the agent more than twice | Automate? |
|---|---|
| "Run the tests; if something fails fix it (not the tests) and run again" | ✅ `/test-and-fix` |
| "Review my diff against the story before I open a PR" | ✅ `code-reviewer` subagent |
| "Add a CRUD endpoint with zod validation and tests" | later (`/new-endpoint`) |
| "Update README API table after changing routes" | later |

## Parts B–D
See `docs/automations.md` (design, how to run, before/after, safety) and `.claude/`, `.mcp.json`.

## Feature 4 – US-05 (`feat/us-05-answer-requests`)
1. `test: US-05 acceptance tests (failing)` – 7 red
2. implementation – 26/26 green
3. `code-reviewer` findings fixed (atomic `available → lent`, 409 message assert)
4. Requests page + E2E extended: owner signs in, accepts the request, the book disappears from the default search (lent).

## Part E (stretch) – own MCP server
Not done.
