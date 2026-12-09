# Bug hunt (Session 8)

App: `labs/session08/bug-hunt/` (bản sao app của giảng viên). Phương pháp: tái hiện → khoanh vùng → đặt giả thuyết → sửa → test chống tái phát.
Commit: `Session 8 bug hunt: … 5 failing regression tests` trước, rồi **mỗi bản sửa một commit** (`bug-hunt #1` … `#5`). Kết quả: **tìm và sửa 5 / 5**, 8/8 test xanh.

| # | Triệu chứng | Tái hiện (test thất bại) | Khoanh vùng | Giả thuyết (trước khi sửa) | Sửa (nguyên nhân gốc) |
|---|---------|--------------------------|---------|----------------------------|------------------|
| 1 | Trang 1 không bao giờ hiện "Write PRD draft" | `GET ?page=1&limit=3` → 3 tên đầu | phân trang trong `app.js` | `start = page * limit` coi trang 1 là trang thứ 2 (tính kiểu đếm từ 0 cho số trang đếm từ 1) | `start = (page - 1) * limit` |
| 2 | Tìm `write` ra 1 trên 2 task | `GET ?q=write` → cả "Write PRD draft" và "write test plan" | bộ lọc tìm kiếm trong `app.js` | `includes` phân biệt hoa thường | chuyển cả hai vế về chữ thường |
| 3 | `?done=false` không ra gì / ra sai task | đánh dấu task 2 xong; `done=false` → 6 task chưa xong, `done=true` → [2] | bộ lọc done trong `app.js` | giá trị query là chuỗi; `Boolean("false") === true`, nên `done=false` trả về task *đã xong* | so sánh chuỗi `"true"`/`"false"`; trả 400 với giá trị khác |
| 4 | User 2 xóa được task của user 1 | `DELETE /api/tasks/1` bằng user 2 → mong đợi 403 | DELETE vs PATCH trong `app.js` | DELETE kiểm tra đăng nhập nhưng không kiểm tra chủ sở hữu (PATCH thì có) | thêm `ownerId !== userId → 403` |
| 5 | Task không tag của bạn cùng nhóm hiện `urgent` | tạo với `["urgent"]`, rồi tạo không tag → mong đợi `[]` | `createTask` trong `store.js` | `Object.assign(DEFAULT_TASK, …)` sửa luôn object mặc định dùng chung, và bản sao `{ ...task }` chỉ là sao chép nông → mọi task dùng chung một mảng `tags` | tạo object mới với mảng `tags` riêng; bỏ `DEFAULT_TASK` |

**Lần đoán đầu của agent có sai chỗ nào không?** Không trong lần chạy này – mỗi giả thuyết đều được xác nhận bằng test thất bại trước khi sửa. Lỗi 5 khó nhất: nhìn qua tưởng chỉ là "tag bị đẩy vào mảng dùng chung"; đọc `reset()` mới thấy object dùng chung còn bị sửa ở mỗi lần `createTask` (id/title/ownerId bị ghi đè lên `DEFAULT_TASK`), nên bản sửa bỏ hẳn object dùng chung chứ không chỉ cái mảng.
_TODO: ghi thời gian cho từng lỗi và một trường hợp lần đoán đầu của agent bị sai._

Thay đổi thêm: `vitest` `^3` → `^5.1.2` trong app bug-hunt (vitest 3 kéo theo một bản tinypool có cảnh báo bảo mật mức critical, xem `docs/security-report.md`).
