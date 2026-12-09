# Ghi chú Lab 04 – Kiểm thử với AI

## Phần A – Cài đặt test (`chore/test-setup`)
| Tầng | Công cụ | Vị trí | Ghi chú |
|-------|------|-------|-------|
| API | Vitest + Supertest | `server/tests/` | `makeTestApp()` dựng app trên DB **SQLite trong bộ nhớ** → không bao giờ đụng `dev.db` |
| Client | Vitest + Testing Library + jsdom | `client/src/**/*.test.tsx` | |
| E2E | Playwright | `e2e/`, `playwright.config.ts` | `webServer` khởi động API với `e2e.db` mới và Vite dev server |

`npm test` chạy với 0 test (`passWithNoTests`) trước khi có test nào; `npm run test:e2e` khởi động được cả hai server.

## Phần B – Tính năng viết test trước: US-04 (`feat/us-04-borrow-request`)
Thứ tự commit (xem được trong `git log`):
1. `test: US-04 acceptance tests (failing)` – 7 test, **6 đỏ / 1 xanh**
2. `US-04: borrow requests – …` – phần cài đặt; test **7/7 xanh**, file test không bị sửa
3. `US-04: Request button and message form on the Browse page`

**Tại sao 1 test đã xanh khi chưa có code?** Test `returns 404 for a book that does not exist` chỉ kiểm tra `status === 404`. Express vốn trả 404 cho route không tồn tại, nên test qua vì lý do sai. → xem phần *săn test yếu*.

**Test phải chỉnh trước khi commit các test đỏ:** test "sách đang cho mượn" ban đầu dùng `POST /api/requests/:id/accept`, thuộc US-05 và chưa tồn tại. Đổi thành đặt `status = 'lent'` trực tiếp trong DB test (có comment trong test giải thích).

**Review diff sau khi xanh:** không có xử lý đặc biệt cho dữ liệu test (không có `if (title === "Clean Code")`); các quy tắc nằm trong `services/requests.ts` và mang tính tổng quát (`owner_id === requesterId`, `status !== 'available'`, truy vấn kiểm tra yêu cầu pending trùng).

## Phần C – Mở rộng bộ test + E2E
Bộ test hiện có: **24 test unit/API + 2 E2E**.

| File | Số test | Kiểm tra gì |
|------|-------|-----------------|
| `server/tests/borrow-requests.test.ts` | 7 | tiêu chí US-04, 404, 401 |
| `server/tests/books.test.ts` | 7 | US-01 kiểm tra dữ liệu/CRUD/403, US-03 tìm kiếm, ký tự đại diện LIKE |
| `server/tests/auth.test.ts` | 5 | US-02: lưu hash bcrypt, 409 với mọi kiểu hoa thường, quy tắc 8 ký tự, cùng thông báo 401, token bị sửa |
| `client/src/components/BookForm.test.tsx` | 2 | tên trống không được gửi; gửi đủ các trường |
| `client/src/components/RequestForm.test.tsx` | 3 | giới hạn 300 ký tự mà không gọi API; xác nhận; hiện lỗi từ server |
| `e2e/main-flow.spec.ts` | 1 | chủ sách đăng sách → sinh viên khác tìm và gửi yêu cầu (chỉ dùng locator theo role/label) |
| `e2e/smoke.spec.ts` | 1 | app tải được |

**Một test mới tìm ra lỗi thật:** `treats % and _ in the search text as normal characters` thất bại – tìm `%` trả về **tất cả** sách, vì `%` được đưa vào `LIKE` mà không escape. Đã sửa trong `services/books.ts` (escape `\ % _` + `ESCAPE '\'`), không sửa test.

### Săn test yếu
| Test yếu | Tại sao yếu | Cách sửa |
|-----------|----------|-----|
| `returns 404 for a book that does not exist` | qua **trước khi** route tồn tại (404 mặc định của Express) – nó không kiểm tra code của mình | giờ kiểm tra thêm `error === "Book not found"` |

## Phần D – CI
`.github/workflows/ci.yml`: `npm ci` → `npm run lint` (kiểm tra kiểu TypeScript) → `npm test` → cài Playwright Chromium → `npm run test:e2e`; tải lên `test-results/` khi thất bại.
- _TODO (trên GitHub): Settings → Branches → bắt buộc check **CI / test** trước khi merge vào `main`._

## Exit ticket – loại test nào bắt lỗi sớm nhất?
| Lỗi | Loại test |
|-----|-----------|
| Tìm `%` trả về mọi sách | API (Supertest) |
| Form yêu cầu mượn gọi API với lời nhắn 301 ký tự | unit (component) |
| Đăng ký thành công nhưng header không bao giờ hiện tên | E2E |
| `parseDbDate` coi giờ SQLite là giờ địa phương | unit |
