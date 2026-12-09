# Báo cáo so sánh review – BookSwap (Session 8)

> Câu hỏi nghiên cứu nhỏ: **Review code bằng AI so với review của người trên code thật của mình thì thế nào?**

## 1. Cách làm
- **PR được review:** `feat/us-05-answer-requests` của chính mình (US-05, 10 file, +320 / −4 dòng) – dùng làm mẫu vì phần ghép cặp chéo giữa các nhóm diễn ra trên lớp.
  _TODO (class): làm lại trên PR nhóm khác đưa, và đưa PR của mình cho họ (làm một mình: hỏi giảng viên cách thay thế)._
- **Người review:** _TODO (tên)_ ; thời gian: _TODO_ (làm một mình: tự review sau một thời gian để nhìn code bằng con mắt mới)
- **AI review:** prompt AI review của lab cùng story US-05 + tiêu chí chấp nhận, chạy sau khi merge trên `git diff <merge>^1 <merge>`; thời gian: khoảng 5 phút kể cả đọc kết quả.

## 2. Kết quả
| # | Tóm tắt comment | Loại | Ai tìm ra | Đúng? | Mức độ |
|---|-----------------|----------|----------|--------|----------|
| 1 | `DELETE /api/books/:id` cho phép chủ sách xóa sách **đang cho mượn**; xóa dây chuyền (cascade) xóa luôn yêu cầu đã chấp nhận, nên người mượn mất bản ghi | tính đúng đắn | AI | Đ | TB |
| 2 | Nút Accept / Decline vẫn bấm được trong lúc request đang chạy → bấm đúp gửi request thứ hai, bị 409 "Request is not pending" và hiện lỗi | trải nghiệm | AI | Đ | Thấp |
| 3 | `client/tsconfig.tsbuildinfo` (sản phẩm build của `tsc -b`) bị commit | tài liệu/vệ sinh repo | AI | Đ | Thấp |
| 4 | `GET /api/requests/incoming` và `/sent` không có giới hạn/phân trang | hiệu năng / thiết kế API | AI | Đ (chưa gấp với dự án môn học) | Thấp |
| 5 | Không có test component cho `RequestsPage`; chỉ được E2E bao phủ | test | AI | Đ | Thấp |
| 6 | Chấp nhận một yêu cầu thì lặng lẽ từ chối các yêu cầu pending khác – chủ sách không thấy thông báo | trải nghiệm | AI | Một phần – đây là quy tắc của PRD; có thông báo thì tốt hơn | Thấp |
| 7 | (trước đó, trước khi merge – subagent `code-reviewer`) tranh chấp đọc-rồi-ghi khi accept | tính đúng đắn | AI (subagent) | Đ | TB |
| h1… | _TODO: comment của người, mỗi cái gắn [loại]_ | | Người | | |

## 3. Số liệu tổng hợp
- Comment của người: _TODO_ (đúng: _TODO_)  Comment của AI: 7 (đúng: 6 hoàn toàn, 1 một phần)  Trùng nhau: _TODO_
- Đã xử lý: #1, #2, #3, #7 đã sửa (`fix/review-findings`, nhánh US-05); #4–#6 ghi lại để làm sau.

## 4. Ví dụ
- **AI tìm ra, người (dự đoán) bỏ sót:** #1 – không ai nghĩ tới việc xóa sách đang cho mượn; AI đã nối `onDelete("CASCADE")` trong migration với route xóa.
- **Người tìm ra, AI bỏ sót:** _TODO_
- **Comment AI sai / yếu:** #6 một phần là báo nhầm – hành vi này đúng như PRD yêu cầu; AI không biết đó là quyết định sản phẩm.

## 5. Kinh nghiệm để tin review của AI (từ dữ liệu hiện có – cập nhật sau vòng review của người)
1. AI giỏi nhìn ra **hệ quả chéo giữa các file** (cascade trong migration + route) mà người đọc từng file sẽ bỏ sót → luôn chạy khi đổi schema.
2. AI không biết **tại sao** có một quy tắc sản phẩm (#6) → đối chiếu mọi comment về UX/nghiệp vụ với PRD trước khi làm.
3. Review sau khi merge vẫn tìm ra lỗi; nên chạy subagent `code-reviewer` **trước** khi mở PR (nó tìm ra lỗi tranh chấp #7 trước khi merge).
4. Comment về vệ sinh repo (#3) là việc dễ – chấp nhận luôn không cần bàn.
