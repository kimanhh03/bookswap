# Báo cáo cuối kỳ – BookSwap

SE_18 · Course 4 – *The Modern AI Software Developer* · Làm một mình: Lê Thị Kim Anh

## 1. Vấn đề & người dùng
Sinh viên năm nhất, năm hai cần giáo trình in cho một học kỳ (150–400 nghìn mỗi cuốn), trong khi sinh viên khóa trên để chính những cuốn đó không dùng ở nhà. Hiện họ tìm nhau qua các group Facebook lớn, nơi bài đăng bị trôi trong một ngày và không ai biết cuốn nào còn có sẵn. Chi tiết: [problem statement](problem-statement.md). _Bằng chứng (số liệu khảo sát): TODO._

## 2. Giải pháp
BookSwap cho sinh viên đăng sách có thể cho mượn, tìm theo tên, tác giả hoặc mã môn, gửi yêu cầu mượn, và cho chủ sách chấp nhận/từ chối và đánh dấu đã trả. Đã làm xong cả 5 story Must của [PRD](PRD.md) (US-01 … US-05) cùng story Should US-06 (danh sách yêu cầu tôi đã gửi).

| Màn hình | Ảnh chụp |
|--------|-----------|
| Browse (máy tính) | `docs/ui/browse-after-desktop.png` |
| Browse (điện thoại, 375 px) | `docs/ui/browse-after-phone.png` |
| My books | `docs/ui/my-books-desktop.png` |
| Requests | `docs/ui/requests-desktop.png` |

## 3. Kiến trúc
```
Trình duyệt ──► React 18 + Vite + TS (Vercel)  ──VITE_API_URL──►  Express 5 + TS API (Render)  ──►  PostgreSQL (Neon)
                                                                  /health · log JSON pino         SQLite ở máy & trong test
```
Các quyết định chính:
- **Knex thay vì Prisma** – mạng chặn tải engine của Prisma; Knex chạy cùng câu truy vấn trên SQLite (máy cá nhân, test) và PostgreSQL (chạy thật). Mọi test API chạy trên cả hai trong CI.
- **Quy tắc nghiệp vụ trong services, HTTP trong routes** – `services/requests.ts` chứa các quy tắc mượn (sách của chính mình, yêu cầu trùng, sách có sẵn không, chỉ chủ sách được trả lời) và thực hiện thay đổi trạng thái trong một transaction với `UPDATE … WHERE status = 'available'` có điều kiện.
- **Bearer JWT** (7 ngày) – đơn giản khi frontend và API ở hai domain Vercel/Render; chuyển sang cookie httpOnly là việc ưu tiên tiếp theo (xem báo cáo bảo mật).

## 4. Quy trình làm việc với AI
- **CLAUDE.md** tăng từ 43 dòng (Session 2) lên 60 dòng với quy tắc về test, UI và 6 quy tắc bảo mật. Mỗi quy tắc đến từ một lỗi thật (để lại code không dùng, nguy cơ sửa test, ngày giờ UTC của SQLite, UI chỉ dùng token, …).
- **Lập kế hoạch → commit nhỏ → đọc diff.** Mỗi story có nhánh riêng và được merge bằng merge commit; US-04 và US-05 được làm **viết test trước** (commit test đỏ nằm trước phần cài đặt trong `git log`).
- **Tự động hóa** ([automations.md](automations.md)): `/test-and-fix` (sửa code nguồn, không bao giờ sửa test, tối đa 3 vòng), subagent `code-reviewer` không có công cụ sửa file, Playwright MCP.
- **Điều hiệu quả:** viết test trước ngăn agent uốn test theo code của nó; subagent reviewer tìm ra một lỗi tranh chấp thật trước khi merge.
- **Điều chưa hiệu quả:** code của agent *trông* an toàn nhưng vẫn có lỗi mà chỉ test hoặc đọc kỹ mới thấy – ngày giờ lệch 7 tiếng, `%` khớp mọi sách, hằng dự phòng `"dev-secret"`.

## 5. Chất lượng
- **Test:** 41 test API + 5 test component (Vitest, Supertest, Testing Library) và 5 test E2E Playwright (luồng chính, smoke, kiểm tra truy cập bằng axe ở 1280 px và 375 px, bàn phím).
- **CI** ([ci.yml](../.github/workflows/ci.yml)): `npm audit --audit-level=high`, kiểm tra kiểu, test unit/API, E2E; job thứ hai chạy test API trên PostgreSQL; job Semgrep (tham khảo).
- **Bảo mật** ([security-report.md](security-report.md)): 5 bản sửa kèm test chống tái phát – không gửi stack trace cho client, không viết cứng JWT secret, nâng cấp thư viện có lỗ hổng (6 → 0), danh sách CORS cho phép + helmet, giới hạn tần suất đăng nhập.
- **Review** ([review-comparison.md](review-comparison.md)): AI review PR US-05 cho 7 comment, 6 đúng; đã sửa 4 (ví dụ xóa sách đang cho mượn). Phần review của người/chéo nhóm: TODO.
- **Khả năng truy cập:** Lighthouse 100 ở Browse và Login; kiểm tra axe WCAG A/AA trong CI.

## 6. Deploy & vận hành
- Cấu hình Render (`render.yaml`) và Vercel (`client/vercel.json`) có trong repo; các bước trong [runbook](runbook.md). _URL công khai: TODO sau lần deploy đầu._
- `/health` kiểm tra DB; mỗi request một dòng log JSON có request id, id này cũng được trả về trong response 500; server từ chối khởi động khi thiếu cấu hình production.
- Diễn tập sự cố ([postmortem](postmortem-drill.md)): chẩn đoán DB sập từ `/health` + log; lần khôi phục đầu thất bại (do script khởi động), dạy mình phải xác nhận phần phụ thuộc trước khi đổ cho app; 3 việc cần làm đã xong ngay trong ngày.

## 7. Đóng góp
| Thành viên | Vai trò | Tính năng / tài liệu chính | PR đã viết / review |
|--------|---------|----------------------|-------------------------|
| Lê Thị Kim Anh | Làm một mình – tất cả các vai (Product, Tech lead, QA/Test, Security & DevOps, Reviewer) | toàn bộ: PRD, US-01…US-06, test, CI, bảo mật, UI & a11y, bug hunt, deploy, tài liệu | TODO |

## 8. Bài học & bước tiếp theo
- Viết test thất bại trước, và kiểm tra nó thất bại **vì đúng lý do** (test 404 của mình đã qua khi route còn chưa tồn tại).
- Đọc diff để tìm những gì *bị bỏ lại*, và chạy các công cụ với bộ quy tắc khác nhau (axe ≠ Lighthouse; Semgrep không tìm ra lỗi bảo mật nào trong khi đọc tay lại tìm ra lỗi nghiêm trọng nhất).
- Tiếp theo: cookie httpOnly cho token, hạn trả + nhắc nhở, đánh giá sau khi trả, theo dõi uptime cho `/health`.
- **Tiềm năng EXE101:** chạy thử với hội sinh viên một khoa vào đầu học kỳ, lúc nhu cầu cao nhất.
