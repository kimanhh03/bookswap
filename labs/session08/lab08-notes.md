# Ghi chú Lab 08 – Code review & debug

- **Phần A (review của người vs AI):** [docs/review-comparison.md](../../docs/review-comparison.md) – phần AI đã làm trên PR US-05 của mình (7 comment, 4 đã sửa trong `fix/review-findings` + `fix/delete-error`); phần review của người và PR chéo với nhóm khác còn _TODO (class)_.
- **Phần B (bug hunt):** [docs/bug-hunt.md](../../docs/bug-hunt.md) – 5/5 lỗi, viết test lỗi trước, mỗi bản sửa một commit.
- **Phần C (kinh nghiệm rút ra):** mục 5 của `docs/review-comparison.md`.

## Exit ticket – quy tắc cá nhân của mình
Mình tin một comment review của AI về **thiếu kiểm tra hoặc ảnh hưởng chéo giữa các file** sau khi đã tái hiện nó bằng test; mình **không** làm theo comment AI về hành vi sản phẩm khi chưa đối chiếu PRD.
