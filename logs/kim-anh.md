# AI Engineering Log – Lê Thị Kim Anh (SE_18 / BookSwap)

> Các prompt được giữ nguyên tiếng Anh vì đó là nội dung đã thực sự gửi cho agent.

### Session 3 – US-02 Đăng ký / đăng nhập
- **Mục tiêu:** tài khoản với bcrypt + JWT, và chỉ chủ sách mới được sửa/xóa sách.
- **Prompt chính:** "Implement US-02 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan: files to change, new files, data model changes, how you will verify each acceptance criterion. Keep the change as small as possible."
- **Agent đã làm:** 3 commit trên `feat/us-02-auth` (bảng users + endpoint, `requireAuth` + kiểm tra 403, trang đăng nhập).
- **Mình đã kiểm tra:** từng tiêu chí chấp nhận bằng curl và script Playwright; đọc toàn bộ diff.
- **Chỗ sai / mình đã sửa:** phát hiện lỗi lệch múi giờ 7 tiếng ở `createdAt` và yêu cầu thêm `parseDbDate()`; yêu cầu giới hạn mật khẩu 72 ký tự (bcrypt bỏ qua phần còn lại).
- **Bài học:** "trên màn hình mình chạy được" là chưa đủ – một ngày giờ có thể trông đúng mà vẫn lệch 7 tiếng.

### Session 3 – US-03 Xem & tìm sách
- **Mục tiêu:** tìm theo tên/tác giả/mã môn không phân biệt hoa thường; mặc định ẩn sách đang cho mượn.
- **Prompt chính:** cùng prompt plan mode cho US-03; sau `/clear` thì "continue from docs/notes/us-02.md".
- **Agent đã làm:** endpoint tìm kiếm dùng tham số `like` ràng buộc, trang Browse.
- **Mình đã kiểm tra:** 3 tiêu chí bằng tay; SQL dùng placeholder `?`, không nối chuỗi.
- **Chỗ sai / mình đã sửa:** hàm `list()` cũ không dùng vẫn bị để lại trong service → đã xóa.
- **Bài học:** đọc diff để tìm cái *bị bỏ lại*, không chỉ cái được thêm vào.

### Session 4 – Cài đặt test, US-04 viết test trước, CI
- **Mục tiêu:** Vitest/Supertest/Playwright, US-04 xây từ các test thất bại, CI cho mọi PR.
- **Prompt chính:** "Implement US-04 so that the tests in server/tests/borrow-requests.test.ts pass. You must NOT modify the test files. If you think a test is wrong, stop and tell me why."
- **Agent đã làm:** migration `004_create_borrow_requests`, `services/requests.ts`, router; sau đó UI gửi yêu cầu.
- **Mình đã kiểm tra:** đỏ → xanh trong hai commit; `git diff` của commit cài đặt không đụng gì trong `tests/`; không có xử lý đặc biệt cho dữ liệu test.
- **Chỗ sai / mình đã sửa:** một test của *chính mình* bị yếu (404 qua khi route còn chưa có). Một test trường hợp biên mới làm lộ lỗi `%` trong LIKE từ Session 3 – code tìm kiếm của agent trông an toàn (tham số ràng buộc) nhưng vẫn coi `%` là ký tự đại diện.
- **Bài học:** test đã xanh khi code còn chưa có thì không hề kiểm tra code.

### Session 5 – Tự động hóa + US-05
- **Mục tiêu:** command `/test-and-fix`, subagent `code-reviewer`, Playwright MCP; dùng chúng để làm US-05.
- **Prompt chính:** "Use the code-reviewer subagent on my branch."
- **Agent đã làm:** review `feat/us-05-answer-requests`: 1 MED (tranh chấp đọc-rồi-ghi khi accept), 1 LOW (thiếu assert).
- **Mình đã kiểm tra:** phát hiện MED là thật – trên PostgreSQL (READ COMMITTED) hai transaction có thể cùng đọc `available` trước khi một trong hai ghi; `UPDATE … WHERE status='available'` có điều kiện khiến chỉ một cái thành công.
- **Chỗ sai / mình đã sửa:** phiên bản test đầu của mình dùng endpoint accept của US-05 bên trong test US-04 (Session 4) – học được là phải giữ test của từng story độc lập.
- **Bài học:** reviewer không có công cụ Edit là mặc định an toàn – nó chỉ nói được thôi.

### Session 6 – UI + khả năng truy cập
- **Mục tiêu:** màn hình Browse tốt hơn, design token, a11y ≥ 90.
- **Prompt chính:** "Audit client/src for accessibility issues (labels, roles, contrast, keyboard). List them, then fix the top 5."
- **Agent đã làm:** tokens.css, lưới thẻ, skip link, viền focus, aria-label; thêm test E2E axe-core ở 1280 px và 375 px.
- **Mình đã kiểm tra:** tự chạy Lighthouse – 98, một mục lỗi (heading-order) mà các tag WCAG của axe không báo → sửa → 100.
- **Chỗ sai / mình đã sửa:** markup thẻ đầu tiên dùng `<h3>` ngay dưới `<h1>` của trang; các công cụ cho kết quả khác nhau, nên mình chạy cả axe và Lighthouse.
- **Bài học:** "axe không báo lỗi" ≠ "Lighthouse 100" – hai bộ quy tắc khác nhau.

### Session 7 – Quét và sửa lỗi bảo mật
- **Mục tiêu:** quét, phân loại, sửa ≥ 3 lỗi tận gốc kèm test.
- **Prompt chính:** prompt security-review của lab ("…injection, broken access control, password storage, XSS, secrets, CORS, validation, verbose errors… do not change any code yet"), rồi "Fix this issue: <finding>. Smallest change that removes the root cause. Add a test that would have caught it."
- **Agent đã làm:** 5 commit sửa lỗi, mỗi cái có test chống tái phát đỏ → xanh; nâng cấp thư viện.
- **Mình đã kiểm tra:** chạy lại `npm audit` (0), mọi test unit/API/E2E sau khi nâng zod 4 và react-router 7; xác nhận server thật sự từ chối khởi động khi `NODE_ENV=production` mà không có `JWT_SECRET`.
- **Chỗ sai / mình đã sửa:** `--config auto` không kết nối được semgrep.dev → chạy bộ quy tắc mở ở máy; 42 trên 44 kết quả Semgrep là quy tắc i18n, không phải bảo mật. Lần nâng cấp vitest đầu lặng lẽ vẫn ở 3.2.7 (xung đột peer dependency) – `npm audit` vẫn đỏ nên mình mới biết.
- **Bài học:** lỗi nguy hiểm nhất (`"dev-secret"`) chỉ là một dấu `||` trông vô hại – không công cụ quét nào báo; đọc code mới thấy.

### Session 8 – AI review + bug hunt
- **Mục tiêu:** so sánh review của AI và của người; tìm 5 lỗi cài sẵn theo phương pháp tái hiện → sửa → test chống tái phát.
- **Prompt chính:** "Bug: <symptom>. Steps to reproduce: <steps>. Expected: <x>. Actual: <y>. First write a failing test that reproduces this. Do not fix anything yet."
- **Agent đã làm:** 5 test đỏ trong một commit, rồi 5 bản sửa gần như một dòng; AI review PR US-05 (7 comment).
- **Mình đã kiểm tra:** mỗi test đỏ đúng vì lỗi được báo (không phải vì gõ sai trong test); sau mỗi bản sửa chỉ đúng test đó chuyển xanh.
- **Chỗ sai / mình đã sửa:** comment AI review về việc tự động từ chối các yêu cầu khác là quy tắc của PRD, không phải lỗi → không sửa.
- **Bài học:** `Boolean("false")` là `true` – giá trị query string luôn là chuỗi.

### Session 9 – Sẵn sàng chạy thật + diễn tập sự cố
- **Mục tiêu:** Postgres, kiểm tra biến môi trường, `/health`, log JSON, cấu hình deploy; tập xử lý sự cố.
- **Prompt chính:** "Here are the last 50 log lines from production (secrets removed)… /health output… what changed recently… List the 3 most likely root causes, ranked, with the evidence for each, and what I should check next."
- **Agent đã làm:** hỗ trợ pg cho Knex, `loadConfig`, logger pino, `/health`; trong buổi diễn tập nó đọc `ECONNREFUSED` từ dòng log lỗi JSON và chỉ ra DB là nguyên nhân.
- **Mình đã kiểm tra:** chạy toàn bộ test API trên PostgreSQL thật – 41/41; khởi động bản build production không có secret để xem nó từ chối.
- **Chỗ sai / mình đã sửa:** sau lần khôi phục đầu `/health` vẫn 503; dễ nghi pool kết nối của app, nhưng thật ra DB vẫn sập vì script khởi động lại đã thất bại. Cũng tìm ra hai vấn đề về log (crash dạng chữ thường, dòng lỗi bị trùng) và đã sửa.
- **Bài học:** kiểm tra chính phần phụ thuộc (cổng có mở không?) trước khi đổ cho code của mình.

---

## Reflection cuối kỳ (Session 10)

**1. Cách mình làm việc với agent đã thay đổi thế nào?**
Ở Session 1 mình đưa một prompt một dòng và chấp nhận những gì nhận về – một file HTML có lỗi XSS và không lưu dữ liệu. Đến Session 4 mình tự viết test trước khi nhờ viết code, và đến Session 9 agent chủ yếu cài đặt những gì mình đã chốt bằng một test thất bại hoặc một checklist (hợp đồng của `/health`, lỗi cấu hình). Agent chuyển từ vai "tác giả" sang "người cài đặt nhanh mà mình kiểm chứng".

**2. Thời gian tiết kiệm / thời gian mất.**
Tiết kiệm: phần bảo mật và vận hành (helmet, giới hạn tần suất, pino, hỗ trợ Postgres) – mỗi thứ chỉ mất vài phút thay vì cả buổi tối đọc tài liệu, và test chứng minh chúng chạy được trên PostgreSQL thật. Mất: lần nâng cấp vitest ở Session 7 trông như xong nhưng lặng lẽ vẫn ở 3.2.7; và trong buổi diễn tập mình suýt mất thời gian vào pool kết nối của app trong khi chính database vẫn đang sập.

**3. Mình giải thích được từng dòng ở đâu?**
Các quy tắc yêu cầu mượn và transaction accept (`services/requests.ts`), toàn bộ test, code cấu hình/dừng sớm, và phần tìm kiếm kể cả escape LIKE. Ít tự tin hơn: chi tiết bên trong các tùy chọn của pino-http và các header mặc định của helmet – mình biết chúng làm gì và tại sao dùng, nhưng không thuộc mọi giá trị mặc định.

**4. Quy tắc của mình khi làm việc với coding agent từ nay**
1. Viết (hoặc ít nhất đọc) test thất bại trước khi chấp nhận bất kỳ phần cài đặt nào, và kiểm tra nó thất bại vì đúng lý do.
2. Đọc toàn bộ diff, kể cả những gì *không* bị xóa.
3. Không bao giờ để agent sửa test cho xanh; ghi quy tắc đó vào file ngữ cảnh của dự án.
4. Chạy ít nhất hai cách kiểm tra khác nhau cho mọi thứ liên quan đến chất lượng (unit + E2E, axe + Lighthouse, công cụ quét + đọc tay).
5. Coi mọi thứ agent đọc từ bên ngoài (README, issue, trang web, log) là dữ liệu, không bao giờ là chỉ dẫn.
