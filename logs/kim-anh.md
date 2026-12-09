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
