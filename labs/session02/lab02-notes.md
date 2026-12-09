# Ghi chú Lab 02 – Ngữ cảnh là tất cả (M1)

## Phần A – Agent đóng vai người phỏng vấn → PRD v1
Các câu hỏi phỏng vấn của agent và quyết định **nháp** dùng cho PRD v1.
_TODO (team): cả nhóm chạy prompt phỏng vấn cùng nhau và xác nhận hoặc sửa từng quyết định – bản nháp này do Kim Anh viết cùng agent. (Làm một mình: tự xác nhận là đủ.)_

| # | Câu hỏi của agent | Quyết định nháp |
|---|------------------|-----------------|
| 1 | Người dùng chính là người cho mượn hay người mượn? | Cả hai đều là sinh viên; nỗi đau chính là của người mượn (chi phí), nhưng không có người cho mượn thì không có sách → thiết kế cho người cho mượn trước (đăng sách phải dưới 1 phút). |
| 2 | Chỉ cho mượn, hay cả bán/trao đổi? | Chỉ cho mượn. Bán = thanh toán = ngoài phạm vi. |
| 3 | Hai bên gặp nhau giao sách thế nào? | Tự hẹn ngoài app ở v1 (có ô lời nhắn trong yêu cầu mượn). |
| 4 | Người cho mượn có cần duyệt từng người mượn không? | Có – chấp nhận/từ chối (US-05). |
| 5 | Tìm theo mã môn có quan trọng không? | Có – sinh viên nghĩ theo mã môn (CSD201, SWE201). |
| 6 | Có cần tài khoản không? | Có, email + mật khẩu. Không đăng nhập mạng xã hội. |
| 7 | Nếu nhiều người cùng yêu cầu một cuốn? | Chủ sách chấp nhận một người; những người khác tự động bị từ chối. |
| 8 | Có theo dõi hạn trả và nhắc nhở không? | Không làm ở v1. |

Phần cắt bỏ trong bản nháp: chat, đánh giá, ảnh, thông báo, đặt cọc.
Kết quả: `docs/PRD.md` – 5 story Must (US-01…US-05), mỗi story có ≥ 2 tiêu chí Given/When/Then, và danh sách *Ngoài phạm vi* rõ ràng.

## Phần B – CLAUDE.md
`CLAUDE.md` gồm: tóm tắt dự án, công nghệ, lệnh chính xác, cấu trúc thư mục, quy ước, quy tắc làm việc. 43 dòng.
Ghi nhận thay đổi công nghệ: dùng Knex thay Prisma (không tải được file engine của Prisma qua proxy mạng). **Cần giảng viên duyệt.**

## Phần C – Khung dự án + tính năng đầu tiên (CRUD US-01, chưa có đăng nhập)
Nhánh `feat/scaffold` → merge bằng merge commit.

Kiểm tra tay từng thao tác CRUD:
| Thao tác | Cách làm | Kết quả |
|--------|-----|--------|
| Tạo với tên trống | bấm Save trên UI | "Title is required", không gửi request ✅ |
| Tạo | form trên UI | hiện trong danh sách ✅ (API 201) |
| Sửa + tải lại | UI | hiện tên mới ✅ |
| Xóa | UI + xác nhận | đã xóa; `GET /api/books/1` → 404 ✅ |
| Kiểm tra dữ liệu ở API | `curl -X POST … '{"title":""}'` | 400 `{"error":"Title is required"}` ✅ |

**Lỗi tìm được khi test:** sau khi bấm *Edit* rồi gõ rất nhanh, tác giả và mã môn bị mất. Nguyên nhân: các hàm `onChange` của form dùng `setForm({ ...form, … })` với giá trị `form` từ lần render cũ, trong khi một `useEffect` đang điền form để sửa. Cách sửa: dùng cập nhật dạng hàm `setForm((f) => ({ ...f, … }))`.

Chưa làm (cố ý – để cho story sau): kiểm tra quyền sở hữu (tiêu chí cuối của US-01 cần đăng nhập từ US-02). Hiện API cho phép bất kỳ ai sửa/xóa bất kỳ sách nào.

## Checklist M1
- [x] `docs/PRD.md` – 5 story Must, tiêu chí kiểm thử được, phần ngoài phạm vi
- [x] `CLAUDE.md` – lệnh đã kiểm tra
- [x] Khung `client/` + `server/`, CRUD cho Book
- [x] `README.md` có hướng dẫn cài đặt & chạy
- [x] `.env.example`; `.gitignore` có `.env`
- [ ] Thử README trên máy thành viên khác – _TODO (team) – làm một mình: không áp dụng_
- [ ] PR được thành viên khác review và merge – _TODO (team): merge đã có trong lịch sử; review trên GitHub cần người thứ hai – làm một mình: không áp dụng_

## Exit ticket
Tiêu chí chấp nhận của mình (QA lead): *"Khi tôi gửi PUT hoặc DELETE cho sách của người khác, thì API trả về 403 và sách không đổi."*
