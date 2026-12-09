# Ghi chú Lab 03 – Lập kế hoạch → Xây dựng → Kiểm chứng

Hai story Must, mỗi story một nhánh, làm theo từng bước nhỏ có commit:

| Story | Nhánh | Các commit (bước) |
|-------|--------|-----------------|
| US-02 Đăng ký / đăng nhập | `feat/us-02-auth` | 1) bảng users + endpoint auth · 2) `requireAuth` + chỉ chủ sách được sửa/xóa · 3) trang đăng nhập phía client + auth context |
| US-03 Xem & tìm sách | `feat/us-03-search` | 1) API tìm kiếm · 2) trang Browse + xóa code không dùng |

## US-02 – kế hoạch (plan mode) và review
Kế hoạch agent đề xuất (3 bước, xem `docs/notes/us-02.md`) → review theo checklist:
- *Mỗi tiêu chí chấp nhận có cách kiểm chứng không?* Có – curl cho 409/401, UI cho đăng ký/đăng nhập.
- *Có gì ngoài phạm vi không?* Không – không có đặt lại mật khẩu, không đăng nhập mạng xã hội.
- *Có thay đổi không liên quan không?* Một: đổi tên `BooksPage` thành `MyBooksPage` vì trang giờ chỉ hiện sách của người đang đăng nhập. Chấp nhận, vì story làm thay đổi bản chất trang.
- Thêm vào kế hoạch: tiêu chí cuối của US-01 (403 khi sửa sách người khác), vì nó cần đăng nhập và còn bỏ ngỏ từ Session 2.

### Mô tả PR – US-02 (kiểm tra tay các tiêu chí chấp nhận)
| Tiêu chí | Cách kiểm tra | Kết quả |
|-----------|-------------|--------|
| Đăng ký email mới, tên, mật khẩu ≥ 8 ký tự → được đăng nhập, tên ở header | UI (script Playwright) | ✅ header hiện "Kim Anh", chuyển tới /my-books |
| Email đã đăng ký → "Email is already registered" (409) | `curl` với `ANH@fpt.edu.vn` (khác hoa thường) | ✅ 409 – email được chuyển về chữ thường |
| Sai mật khẩu → "Invalid email or password" (401) | UI + curl | ✅ cùng một thông báo cho email không tồn tại và sai mật khẩu |
| Chưa đăng nhập → `POST /api/books` 401 | curl không có token | ✅ 401 `{"error":"Sign in required"}` |
| (US-01) sửa/xóa sách người khác → 403 | curl dùng token của user B trên sách của A | ✅ 403 cho cả PUT và DELETE |

### Những gì mình sửa trong diff của agent
- Service trả `created_at` thẳng từ SQLite ("2026-12-09 02:01:33", không có múi giờ). `new Date()` đọc nó thành **giờ địa phương**, nên API trả giờ lệch 7 tiếng (mình ở UTC+7). Thêm `parseDbDate()` để đánh dấu timestamp SQLite là UTC.
- Đặt độ dài tối đa của `password` là 72: bcrypt bỏ qua các byte sau byte thứ 72, nên mật khẩu dài hơn chỉ tạo cảm giác an toàn giả.

## US-03 – kế hoạch và review
- Tìm kiếm làm trong SQL với `lower(column) like ?` và **tham số ràng buộc** (không nối chuỗi).
- Giới hạn kết quả 100 dòng.
- Query string được kiểm tra bằng zod (`q` ≤ 100 ký tự, `includeLent` là `"true"`/`"false"`).

| Tiêu chí | Cách kiểm tra | Kết quả |
|-----------|-------------|--------|
| Tìm `swe201` → chỉ cuốn SWE201 | UI với 4 cuốn | ✅ |
| Sách `lent` bị ẩn trừ khi bật "show lent books" | đặt một cuốn thành `lent` trong DB, so `GET /api/books` với `?includeLent=true` | ✅ |
| Không khớp → "No books found" | tìm `zzz` trên UI | ✅ |

**Bắt được khi đọc diff:** ban đầu agent giữ hàm `list()` cũ bên cạnh `search()` mới. Không còn chỗ nào gọi nó → đã xóa (checklist: "file / code không dùng").

**Reset ngữ cảnh:** sau US-02, agent ghi tiến độ vào `docs/notes/us-02.md`; cuộc hội thoại được xóa trước khi bắt đầu US-03.

## Review
- Đã thêm PR template: `.github/pull_request_template.md`.
- _TODO (team): mỗi PR cần ≥ 2 comment review từ thành viên khác trên GitHub (một câu hỏi, một gợi ý). Làm một mình: không áp dụng._

## Exit ticket
Dòng đã sửa: `createdAt: new Date(r.created_at).toISOString(),` → `createdAt: parseDbDate(r.created_at),` – bản gốc đọc giờ UTC của SQLite thành giờ địa phương và làm lệch mọi ngày 7 tiếng.
