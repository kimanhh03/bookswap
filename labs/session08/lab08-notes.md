# Lab 08 notes – Code review & debugging

- **Part A (human vs AI review):** `docs/review-comparison.md` – AI half done on our US-05 PR (7 comments, 4 fixed in `fix/review-findings` + `fix/delete-error`); human half and the cross-team PR are _TODO (class)_.
- **Part B (bug hunt):** `docs/bug-hunt.md` – 5/5 bugs, failing tests first, one commit per fix.
- **Part C (heuristics):** section 5 of `docs/review-comparison.md`.

## Exit ticket – my personal rule
I trust an AI review comment about **missing checks or cross-file effects** after I reproduce it with a test; I do **not** act on AI comments about product behaviour without checking the PRD first.
