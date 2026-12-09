# Lab 07 notes – Secure AI code

Everything is in **`docs/security-report.md`** (scans, triage table, 5 fixes with before → after, prompt-injection notes, prevention).

Summary:
| | Before | After |
|---|---|---|
| npm audit | 6 vulnerable packages (2 critical, 2 high, 2 moderate) | 0 |
| Stack traces to client | yes | no (`"Internal error"`) |
| JWT secret | `"dev-secret"` fallback | required ≥ 32 chars in production, random in dev |
| CORS | any origin | `CORS_ORIGIN` allowlist + helmet headers |
| Sign-in brute force | unlimited | 10 failures / 15 min → 429 |
| API tests | 26 | 33 (7 security regression tests) |

Fix branch history: one commit per fix (`sec(fix 1)` … `sec(fix 5)`), each with its test.

- _TODO (team, on GitHub): check the `security` job output on the first CI run; add a `.semgrepignore`/rule exclusion for `jsx-not-internationalized`, then remove `continue-on-error`._
