# Tự động hóa (Session 5)

Hai automation nằm trong repo, nên ai pull về cũng có. Cả hai là file Markdown thường mà Claude Code đọc từ `.claude/`.

| # | Tên | Loại | File |
|---|------|------|------|
| 1 | `/test-and-fix` | slash command | `.claude/commands/test-and-fix.md` |
| 2 | `code-reviewer` | subagent | `.claude/agents/code-reviewer.md` |
| + | Playwright MCP | MCP server có sẵn | `.mcp.json` |

---

## 1. `/test-and-fix`
1. **Mục tiêu** – thay cho prompt đã gõ nhiều lần ở Session 3–4: "chạy test, nếu lỗi thì sửa rồi chạy lại".
2. **Thiết kế** – slash command. Đầu vào: tùy chọn `server`, `client` hoặc một file test. Đầu ra: một dòng nếu xanh; nếu không thì bảng *test lỗi → nguyên nhân gốc → cách sửa (file:dòng)*, các file đã đổi và những gì vẫn còn lỗi. Tối đa 3 vòng.
3. **Cách chạy** – trong Claude Code: `/test-and-fix`, `/test-and-fix server`, `/test-and-fix server/tests/books.test.ts`.
4. **Trước vs sau** – trước: phải nhắc lại quy tắc "không bao giờ sửa test" trong mỗi prompt, và từng quên một lần. Sau: quy tắc nằm sẵn trong command nên không thể quên. _(Thời gian: TODO – đo một lần chạy thật trong Claude Code: prompt tay vs. command.)_
5. **An toàn** – chỉ được sửa `server/src` và `client/src`; không được sửa `server/tests/`, `e2e/` hay `*.test.ts(x)`; phải dừng và giải thích nếu một test có vẻ sai; không bao giờ commit, push hay xóa. Cũng được nhắc lại trong `CLAUDE.md` ("Never change tests to make them pass without asking").

## 2. Subagent `code-reviewer`
1. **Mục tiêu** – một lượt review trước khi mở PR, để người review tập trung vào logic nghiệp vụ, không phải đi tìm chỗ thiếu kiểm tra 403.
2. **Thiết kế** – subagent có ngữ cảnh riêng. Đọc `git diff main...HEAD`, story trong `docs/PRD.md` và `CLAUDE.md`. Đối chiếu từng tiêu chí chấp nhận với test, kiểm soát truy cập, kiểm tra zod, định dạng lỗi, secret/stack trace, code thừa. Đầu ra: `[HIGH|MED|LOW] file:dòng – vấn đề – cách sửa` + `Ready for PR: yes/no`.
3. **Cách chạy** – "Use the code-reviewer subagent on my branch." (`/agents` sẽ liệt kê nó.)
4. **Trước vs sau** – đã dùng trên `feat/us-05-answer-requests` (Tính năng 4). Phát hiện:
   - `[MED] server/src/services/requests.ts` – accept đọc `book.status` rồi cập nhật bằng một query riêng; trên PostgreSQL, hai lần accept cùng lúc có thể cùng thành công – cần cập nhật có điều kiện (`where status = 'available'`) và kiểm tra số dòng bị ảnh hưởng. → **đã sửa**
   - `[LOW] server/tests/answer-requests.test.ts` – lỗi 409 khi "return" một yêu cầu đang pending không kiểm tra nội dung thông báo. → **đã sửa**
   - `Ready for PR: no` → sau khi sửa: `yes`.
5. **An toàn** – `tools: Read, Grep, Glob, Bash` – **không có Edit/Write**, nên không sửa được code. Prompt giới hạn Bash ở các lệnh chỉ đọc (`git diff`, `git log`, `npm test`) và cấm commit hay push. Rủi ro còn lại: về kỹ thuật Bash vẫn chạy được mọi lệnh → dựa vào hộp xin quyền của Claude Code cho mọi lệnh không nằm trong danh sách cho phép.

## Playwright MCP
`.mcp.json` (phạm vi project) – agent có thể mở app đang chạy trong trình duyệt, bấm thử và chụp màn hình. Lệnh tương đương: `claude mcp add --scope project playwright -- npx @playwright/mcp@latest`.
Nguồn: gói chính thức `@playwright/mcp` của Microsoft. _TODO: chạy `/mcp` một lần trong Claude Code để xác nhận kết nối được._

## Tính năng 4 đã dùng automation thế nào
US-05 (chấp nhận/từ chối/trả sách) được làm theo kiểu viết test trước; checklist của `code-reviewer` được chạy trên nhánh trước khi merge và tìm ra lỗi tranh chấp (race condition) ở trên.

> Ghi chú: trong lần chạy này, agent làm theo hướng dẫn của các automation từng bước ngay trong cùng phiên, chứ không gọi qua Claude Code CLI. Hãy chạy thử một lần trong Claude Code (`/test-and-fix`, `/agents`) để xác nhận chúng tải được trên phiên bản của bạn.

## Exit ticket – rủi ro khi thêm công cụ
Nhiều công cụ hơn = nhiều đường hơn để văn bản không đáng tin (một issue, một trang web mở qua MCP) khiến agent *hành động*. Hạn chế: chỉ cho mỗi subagent đúng công cụ nó cần (reviewer không có Edit/Write), giữ hộp xin quyền cho Bash, và chỉ dùng MCP server chính thức.
