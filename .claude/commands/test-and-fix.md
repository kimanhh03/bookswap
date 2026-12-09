---
description: Run the test suite, fix failures in source code (never in tests), repeat up to 3 times
argument-hint: [optional workspace (server|client) or test file]
---
Run the tests:
- If `$ARGUMENTS` is empty: `npm test` from the repo root.
- If it is `server` or `client`: `npm test -w $ARGUMENTS`.
- Otherwise treat it as a test file: `npx vitest run $ARGUMENTS` inside the workspace that contains it.

If all tests pass, reply with one line: "<n> tests passed" and stop.

If tests fail:
1. Summarise each failure in one line: `test name → reason`.
2. Fix the SOURCE code under `server/src` or `client/src`.
   Do NOT edit files under `server/tests/`, `e2e/`, or any `*.test.ts(x)` file.
   If you believe a test is wrong, STOP and explain why instead of changing it.
3. Run the same tests again. Repeat at most 3 times.

Finish with:
| Failing test | Root cause | Fix (file:line) |
|---|---|---|
then the list of files you changed, and anything you could not fix.
Never run `git commit`, `git push`, or delete files.
