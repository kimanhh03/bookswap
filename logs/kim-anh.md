# AI Engineering Log – Lê Thị Kim Anh (SE_18 / BookSwap)

### Session 3 – US-02 Sign up / sign in
- **Goal:** accounts with bcrypt + JWT, and owner-only edit/delete for books.
- **Key prompt(s):** "Implement US-02 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan: files to change, new files, data model changes, how you will verify each acceptance criterion. Keep the change as small as possible."
- **What the agent did:** 3 commits on `feat/us-02-auth` (users table + endpoints, `requireAuth` + 403 checks, login page).
- **What I checked:** every acceptance criterion with curl and a Playwright script; read the full diff.
- **What was wrong / what I changed:** found the 7-hour time-zone error in `createdAt` and asked for `parseDbDate()`; asked for a 72-char password limit (bcrypt ignores the rest).
- **What I learned:** "it works on my screen" is not enough – a date can look fine and still be 7 hours off.

### Session 3 – US-03 Browse & search
- **Goal:** case-insensitive search by title/author/course code; hide lent books by default.
- **Key prompt(s):** same plan-mode prompt for US-03; then "continue from docs/notes/us-02.md" after `/clear`.
- **What the agent did:** search endpoint with bound `like` parameters, Browse page.
- **What I checked:** 3 criteria by hand; the SQL uses `?` placeholders, not string concatenation.
- **What was wrong / what I changed:** the old unused `list()` was left in the service → removed.
- **What I learned:** read the diff for what is *left behind*, not only what is added.

### Session 4 – Test setup, US-04 test-first, CI
- **Goal:** Vitest/Supertest/Playwright, US-04 built from failing tests, CI on every PR.
- **Key prompt(s):** "Implement US-04 so that the tests in server/tests/borrow-requests.test.ts pass. You must NOT modify the test files. If you think a test is wrong, stop and tell me why."
- **What the agent did:** migration `004_create_borrow_requests`, `services/requests.ts`, router; then the Request UI.
- **What I checked:** red → green in two commits; `git diff` of the implementation commit has no changes under `tests/`; no special-cased test data.
- **What was wrong / what I changed:** one of *my* tests was weak (404 passed before the route existed). A new edge-case test exposed the LIKE `%` bug from Session 3 – the agent's search code looked safe (bound parameters) but still treated `%` as a wildcard.
- **What I learned:** a test that is green before the code exists is not testing the code.

### Session 5 – Automations + US-05
- **Goal:** `/test-and-fix` command, `code-reviewer` subagent, Playwright MCP; US-05 with them.
- **Key prompt(s):** "Use the code-reviewer subagent on my branch."
- **What the agent did:** reviewed `feat/us-05-answer-requests`: 1 MED (read-then-write race on accept), 1 LOW (missing assert).
- **What I checked:** that the MED finding is real – on PostgreSQL (READ COMMITTED) two transactions can both read `available` before either writes; the conditional `UPDATE … WHERE status='available'` makes only one succeed.
- **What was wrong / what I changed:** my first version of the tests depended on US-05's accept endpoint inside US-04 tests (Session 4) – I learned to keep story tests independent.
- **What I learned:** a reviewer with no Edit tool is a safe default – it can only talk.

### Session 6 – UI + accessibility
- **Goal:** better Browse screen, design tokens, a11y ≥ 90.
- **Key prompt(s):** "Audit client/src for accessibility issues (labels, roles, contrast, keyboard). List them, then fix the top 5."
- **What the agent did:** tokens.css, card grid, skip link, focus ring, aria-labels; added an axe-core E2E test at 1280 px and 375 px.
- **What I checked:** Lighthouse myself – 98, one failing audit (heading-order) that axe's WCAG tags did not report → fixed → 100.
- **What was wrong / what I changed:** the first card markup used `<h3>` under the page `<h1>`; tools disagree, so I run both axe and Lighthouse.
- **What I learned:** "no axe violations" ≠ "Lighthouse 100" – different rule sets.

### Session 7 – Security scan and fixes
- **Goal:** scan, triage, fix ≥ 3 issues at the root cause with tests.
- **Key prompt(s):** the lab's security-review prompt ("…injection, broken access control, password storage, XSS, secrets, CORS, validation, verbose errors… do not change any code yet"), then "Fix this issue: <finding>. Smallest change that removes the root cause. Add a test that would have caught it."
- **What the agent did:** 5 fix commits, each with a red → green regression test; dependency upgrades.
- **What I checked:** re-ran `npm audit` (0), all unit/API/E2E tests after the zod 4 and react-router 7 upgrades; confirmed the server really refuses to start with `NODE_ENV=production` and no `JWT_SECRET`.
- **What was wrong / what I changed:** `--config auto` could not reach semgrep.dev → ran the open rules locally; 42 of 44 Semgrep hits were an i18n rule, not security. The first vitest upgrade silently stayed on 3.2.7 (peer-dependency conflict) – `npm audit` still red told me.
- **What I learned:** the most dangerous bug (`"dev-secret"`) was one innocent-looking `||` – no scanner flagged it; reading the code did.

### Session 8 – AI review + bug hunt
- **Goal:** compare AI and human review; find 5 seeded bugs with the reproduce → fix → regression method.
- **Key prompt(s):** "Bug: <symptom>. Steps to reproduce: <steps>. Expected: <x>. Actual: <y>. First write a failing test that reproduces this. Do not fix anything yet."
- **What the agent did:** 5 red tests in one commit, then 5 one-line-ish fixes; AI review of the US-05 PR (7 comments).
- **What I checked:** each test was red for the reported reason (not for a typo in the test); after each fix only that test turned green.
- **What was wrong / what I changed:** AI review comment about auto-declining other requests is a PRD rule, not a bug → not changed.
- **What I learned:** `Boolean("false")` is `true` – query strings are always strings.

### Session 9 – Production readiness + incident drill (rehearsal)
- **Goal:** Postgres, env checks, `/health`, JSON logs, deploy config; practise an incident.
- **Key prompt(s):** "Here are the last 50 log lines from production (secrets removed)… /health output… what changed recently… List the 3 most likely root causes, ranked, with the evidence for each, and what I should check next."
- **What the agent did:** Knex pg support, `loadConfig`, pino logger, `/health`; in the drill it read `ECONNREFUSED` from the JSON error line and named the DB as the cause.
- **What I checked:** ran the whole API test suite on a real PostgreSQL – 41/41; started the production build without secrets to see it refuse.
- **What was wrong / what I changed:** after the first recovery attempt `/health` was still 503; it was tempting to suspect the app's connection pool, but the DB was still down because our restart script had failed. Also found two log problems (plain-text crash, duplicate error line) and fixed them.
- **What I learned:** check the dependency itself (is the port open?) before blaming your own code.

---

## Final reflection (Session 10)

**1. How did my way of working with the agent change?**
In Session 1 I gave a one-line prompt and accepted what came back – a single HTML file with an XSS bug and no persistence. By Session 4 I wrote the tests myself before asking for code, and by Session 9 the agent mostly implemented things I had already pinned down with a failing test or a checklist (`/health` contract, config errors). The agent went from "author" to "fast implementer that I verify".

**2. Time saved / time lost.**
Saved: the security and ops work (helmet, rate limit, pino, Postgres support) – each was minutes instead of an evening of reading docs, and the tests proved they worked on a real PostgreSQL. Lost: the vitest upgrade in Session 7 looked done but silently stayed on 3.2.7; and in the drill I almost spent time on the app's connection pool while the database itself was still down.

**3. What can I explain line by line?**
The borrow-request rules and the accept transaction (`services/requests.ts`), all tests, the config/fail-fast code, and the search including the LIKE escaping. Less confident: the inner workings of pino-http's options and helmet's default headers – I know what they do and why we use them, not every default.

**4. My rules for coding agents from now on**
1. Write (or at least read) the failing test before accepting any implementation, and check it fails for the right reason.
2. Read the whole diff, including what was *not* removed.
3. Never let an agent change tests to get green; put that rule in the project context file.
4. Run at least two different checks for anything quality-related (unit + E2E, axe + Lighthouse, scanner + manual read).
5. Treat everything the agent reads from outside (READMEs, issues, web pages, logs) as data, never as instructions.
