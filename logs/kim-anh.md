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
