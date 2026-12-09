# Session 10 – Demo Day checklist

- [ ] Production URL works on a phone; open it 10 minutes before the slot – _TODO after deploy_
- [x] Demo data prepared (fictional students "Nguyễn Thị Lan", "Trần Văn Minh"; no real personal data) – seed script used for screenshots
- [ ] Backup: 2-minute screen recording of the main flow – _TODO_
- [x] Slides exported to PDF: `docs/demo-day.pdf` (8 slides; source `docs/demo-day/slides.html`) – fill in URL, survey numbers and team slide
- [x] Final report: `docs/final-report.md`
- [x] AI Engineering Log with final reflection: `logs/kim-anh.md` – _other members: TODO_
- [x] README: setup, links to all docs, URLs placeholder, team roles placeholder
- [ ] Tag the release after deploying: `git tag v1.0 && git push --tags` (a `v1.0-rc1` tag marks the release candidate)

## Individual Q&A – prepare (my code)
| Likely question | Where to look |
|-----------------|---------------|
| "Walk us through what happens when the owner clicks *Accept*." | `RequestsPage.tsx` `answer()` → `POST /api/requests/:id/accept` → `requestService.act()` transaction: conditional book update, accept, decline others |
| "Why is the ownership check on the server?" | anyone can call the API without our UI (curl) – tests `returns 403 …` |
| "What did the agent get wrong?" | `%` search, UTC dates, `"dev-secret"`, weak 404 test (my own) |
| "Endpoint returns 500 in production – what first?" | `/health`, then logs filtered by `"level":50` and the `requestId` from the response (runbook) |
