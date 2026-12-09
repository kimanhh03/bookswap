# Ghi chú Lab 05 – Mở rộng agent

## Phần A – Những việc lặp lại
| Việc đã nhờ agent làm hơn hai lần | Tự động hóa? |
|---|---|
| "Chạy test; nếu lỗi thì sửa code (không sửa test) rồi chạy lại" | ✅ `/test-and-fix` |
| "Review diff của mình theo story trước khi mở PR" | ✅ subagent `code-reviewer` |
| "Thêm endpoint CRUD có kiểm tra zod và test" | để sau (`/new-endpoint`) |
| "Cập nhật bảng API trong README sau khi đổi route" | để sau |

## Phần B–D
Xem [docs/automations.md](../../docs/automations.md) – thiết kế, cách chạy, trước/sau, an toàn – và thư mục `.claude/`, file `.mcp.json`.

## Tính năng 4 – US-05 (`feat/us-05-answer-requests`)
1. `test: US-05 acceptance tests (failing)` – 7 đỏ
2. phần cài đặt – 26/26 xanh
3. sửa các phát hiện của `code-reviewer` (chuyển `available → lent` một cách nguyên tử, kiểm tra thông báo 409)
4. Trang Requests + mở rộng E2E: chủ sách đăng nhập, chấp nhận yêu cầu, sách biến mất khỏi kết quả tìm mặc định (đang cho mượn).

## Phần E (nâng cao) – MCP server tự viết
Chưa làm.
