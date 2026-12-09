# Problem Statement – Team BookSwap (SE_18)

## Team
| Name | Student ID | Starting role |
|------|-----------|---------------|
| Lê Thị Kim Anh | _(điền MSSV)_ | QA/Test lead |
| _(thành viên 2)_ | | Product/Spec owner |
| _(thành viên 3)_ | | Tech lead |
| _(thành viên 4)_ | | Security & DevOps lead |
| _(thành viên 5)_ | | Reviewer |

## 1. Who is the user?
University students in their first and second year who need printed textbooks and course readers for one semester only, and older students who still keep those books at home.

## 2. What is their pain?
- A new textbook costs 150 000 – 400 000 VND and is used for one semester. Many students photocopy or go without.
- Older students keep last year's books on a shelf. They would lend them, but they only find borrowers by posting in large Facebook groups, where posts get buried in a day and there is no record of who has which book.
- Evidence: _TODO (team) – ask at least 5 students in the class group and write the real numbers here, e.g. "x of y have a textbook they no longer use"._

## 3. Proposed solution
**BookSwap** is a web app where students list books they can lend, search by title or course code, and send a borrow request. The owner accepts or declines and marks the book as returned, so everyone can see which books are available right now.

## 4. Why now / why us?
Every new semester creates the same demand. The core flow (list → search → request → accept → return) fits in 9 weeks. It can continue into EXE101 with campus partners (student unions, libraries).

## 5. First guess at the main user flow
1. Sign up with a student email.
2. List a book (title, author, course code, condition).
3. Another student searches and opens the book.
4. They send a borrow request with a short message.
5. The owner accepts → the book becomes "lent"; later the owner marks it "returned".

## 6. Risks and open questions
- Trust: will owners get their books back? (Could: ratings – out of scope for v1.)
- Do students prefer exchanging or only lending? We start with lending only.
- Meeting place / time is arranged outside the app in v1.
