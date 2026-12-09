# PRD – BookSwap (v1)

> Product Requirements Document for humans and coding agents. Short, specific, testable.

## 1. Goal
Help university students lend and borrow used textbooks for one semester, so that books that sit on a shelf reach a student who needs them.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Guest | not signed in | browse and search available books |
| Member | signed in student | everything a guest can + list own books, request to borrow, answer requests for own books |

There is no admin role in v1.

## 3. User stories & acceptance criteria

### US-01 (Must) – Manage my book listings
**As a** member, **I want** to add, edit and delete the books I can lend, **so that** other students know what I have.
- **Given** I submit the form with an empty title, **when** I click Save, **then** I see "Title is required" and nothing is saved.
- **Given** a valid title (1–120 chars), author (optional, ≤ 80 chars), course code (optional, ≤ 20 chars) and a condition of `new`, `good` or `worn`, **when** I click Save, **then** the book appears in my list with status `available`.
- **Given** a book I own, **when** I edit the title and save, **then** the new title is shown after a page reload.
- **Given** a book I own, **when** I click Delete and confirm, **then** it disappears from the list and `GET /api/books/:id` returns 404.
- **Given** a book owned by someone else, **when** I send `PUT` or `DELETE` for it, **then** the API returns 403 and the book is unchanged.

### US-02 (Must) – Sign up and sign in
**As a** student, **I want** an account, **so that** my listings and requests belong to me.
- **Given** an email that is not registered, a name and a password of at least 8 characters, **when** I sign up, **then** I am signed in and see my name in the header.
- **Given** an email that is already registered, **when** I sign up, **then** I see "Email is already registered" (HTTP 409).
- **Given** a wrong password, **when** I sign in, **then** I see "Invalid email or password" (HTTP 401) and the message does not say which one was wrong.
- **Given** I am not signed in, **when** I call `POST /api/books`, **then** the API returns 401.

### US-03 (Must) – Browse and search available books
**As a** guest or member, **I want** to search books by title, author or course code, **so that** I find the book for my course quickly.
- **Given** 3 books where one has course code `SWE201`, **when** I search `swe201`, **then** only that book is shown (case-insensitive).
- **Given** a book with status `lent`, **when** I open the browse page without the "show lent books" filter, **then** that book is not shown.
- **Given** no book matches, **when** I search, **then** I see "No books found".

### US-04 (Must) – Request to borrow a book
**As a** member, **I want** to send a borrow request with a short message, **so that** the owner knows I need the book.
- **Given** an `available` book owned by someone else, **when** I send a request with a message ≤ 300 chars, **then** the request is saved with status `pending` (HTTP 201).
- **Given** a book I own, **when** I try to request it, **then** I see "You cannot borrow your own book" (HTTP 400).
- **Given** I already have a `pending` request for that book, **when** I request it again, **then** I see "You already requested this book" (HTTP 409).
- **Given** a book with status `lent`, **when** I request it, **then** I see "Book is not available" (HTTP 409).

### US-05 (Must) – Answer requests and mark returns
**As a** book owner, **I want** to accept or decline requests and mark a book as returned, **so that** the book status is always correct.
- **Given** a `pending` request for my book, **when** I accept it, **then** the request becomes `accepted`, the book becomes `lent`, and every other `pending` request for that book becomes `declined`.
- **Given** a `pending` request for my book, **when** I decline it, **then** the request becomes `declined` and the book stays `available`.
- **Given** an `accepted` request for my book, **when** I mark it returned, **then** the request becomes `returned` and the book becomes `available`.
- **Given** a request for a book I do not own, **when** I try to accept, decline or return it, **then** the API returns 403.

### Should / Could / Won't
- **Should – US-06:** "My requests" page showing requests I sent and their status.
- **Could – US-07:** rate a borrower after return.
- **Could – US-08:** upload a photo of the book.
- **Won't (this course):** see *Out of scope*.

## 4. Data model (first version)
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| User | id, email (unique), name, passwordHash, createdAt | 1–n Book, 1–n BorrowRequest |
| Book | id, title, author, courseCode, condition (`new`/`good`/`worn`), status (`available`/`lent`), ownerId, createdAt | n–1 User |
| BorrowRequest | id, bookId, requesterId, message, status (`pending`/`accepted`/`declined`/`returned`), createdAt | n–1 Book, n–1 User |

## 5. Main screens / flow
1. **Browse** (`/`) – search box, list of available books, "show lent books" filter.
2. **Sign in / Sign up** (`/login`).
3. **My books** (`/my-books`) – form to add/edit, my list with edit/delete.
4. **Book detail** – request button with a message field.
5. **Requests** (`/requests`) – incoming requests (accept / decline / mark returned) and sent requests.

## 6. Non-functional requirements
- The browse page shows 50 books in < 1 s on localhost.
- Passwords are hashed with bcrypt; users can only change their own books and answer requests for their own books (checked on the server).
- Works on a 375 px wide phone screen; Lighthouse accessibility ≥ 90.
- API errors are `{ "error": "<message>" }`; no stack traces are sent to the client.

## 7. Out of scope
Payments or deposits · chat between users · selling books · notifications by email/push · book photos · admin moderation · ratings · social login.

## 8. Constraints
- React + Vite + TypeScript, Node.js + Express + TypeScript, zod, SQLite locally, PostgreSQL in production.
- Free tiers only (Render, Vercel, Neon). No paid APIs.
- 9 weeks part-time, team of 4–5.

## 9. Open questions
- Should we restrict sign-up to the university email domain? (Decision for v1: no, any email.)
- How long can a book be lent? (v1: not tracked.)
