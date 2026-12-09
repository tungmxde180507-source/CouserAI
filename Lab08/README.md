# Lab 08 – Code Review & Debugging with AI (Session 8)

## Bàn giao trong folder `Lab08/`
1. **Nghiên cứu Thực nghiệm Human vs. AI Code Review (`docs/review-comparison.md`):**
   - Đối chiếu kết quả review trên PR 268 dòng: bảng phân loại 8 nhận xét theo `[security]`, `[performance]`, `[ux]`, `[tests]`, `[readability]`, số liệu độ chính xác (`Human 100%` vs `AI 66.7%`), trích dẫn cụ thể lỗi AI bắt được mà người bỏ sót (`AbortController` timeout), lỗi người bắt được mà AI bỏ sót (`statusFilter` UX state & CSV formula injection), lỗi AI báo sai (False positive `$queryRaw`), và **5 quy tắc tin cậy AI Review**.
2. **Bug Hunt – Gỡ lỗi có hệ thống 5 Bug (`bug-hunt/` & `docs/bug-hunt.md`):**
   - App Express độc lập trong [`bug-hunt/`](./bug-hunt) đã được viết **5 bài kiểm thử hồi quy (`bug-hunt/tests/bug-hunt-regression.test.js`)** tái hiện lỗi đỏ trước khi sửa tận gốc cả 5 lỗi:
     1. Lệch chỉ số phân trang 1-based (`start = (page - 1) * limit`).
     2. Tìm kiếm `?q=write` phân biệt hoa thường (`.toLowerCase()`).
     3. Bẫy ép kiểu `Boolean("false") === true` trên query string `?done=false`.
     4. Thiếu kiểm tra quyền chủ sở hữu `403` trên `DELETE /api/tasks/:id`.
     5. Rò rỉ mảng `tags` dùng chung qua `Object.assign(DEFAULT_TASK, ...)` trong `src/store.js`.

## Chạy Kiểm thử Bug-Hunt & CampusFix (`Lab08`)
```bash
# 1. Chạy bộ kiểm thử 5 Bug Hunt (8/8 tests PASS)
cd bug-hunt
npm install
npm test

# 2. Chạy ứng dụng chính CampusFix
cd ..
npm install
npm run db:generate
npm test
```
