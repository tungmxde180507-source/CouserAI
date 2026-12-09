# Bằng Chứng Thực Hiện (Evidence Pack) – Lab 04 (Session 4)

- **Sinh viên thực hiện:** Mai Xuân Tùng (`DE180507`) — Tech Lead
- **Mục tiêu Session 4:** Thiết lập Vitest + Supertest + React Testing Library + Playwright E2E, phát triển **Feature 3 (`US-04` Issue Comments) theo đúng TDD (Viết Test Đỏ trước → Code Xanh sau không sửa file test)**, săn & sửa *Weak Test*, và cấu hình GitHub Actions CI.

## 1. Bằng chứng Lịch sử Commit TDD (Red → Green) trên Git
- **Commit Test Đỏ (trước khi có route/service comment):** `000702e` — `test: US-04 acceptance tests (failing)`
  - File `server/tests/comments.api.test.ts` gồm 6 bài kiểm thử nghiệm thu (`400` rỗng, `401` chưa đăng nhập, `404` sai issue, `201` tạo & liệt kê, `403`/`200` sửa theo quyền chủ sở hữu, `403`/`204` xóa theo quyền chủ sở hữu). Khi chạy `npm run test:server`, cả 6 bài đều **FAIL (`expected 404 to be 400/401/201/403`)**.
- **Commit Code Xanh:** `8bf7ad5` — `feat(US-04): implement issue comments CRUD and detail modal UI`
  - Prompt giao cho Agent:
    ```text
    Implement US-04 so that the tests in server/tests/comments.api.test.ts pass.
    You must NOT modify the test files. If you think a test is wrong, stop and tell me why.
    ```
  - Kiểm chứng `git show --stat 8bf7ad5`: file `server/tests/comments.api.test.ts` **0 dòng thay đổi**, toàn bộ 6/6 bài test chuyển sang **PASS**.

## 2. Bằng chứng Săn & Sửa Bài Test Yếu (Weak-Test Hunt)
Chi tiết tại [`docs/notes/us-04-tdd-and-weak-test.md`](../docs/notes/us-04-tdd-and-weak-test.md):
- **Trước khi sửa (Weak):** `expect(res.status).toBeDefined()` — luôn pass kể cả khi server trả lỗi `500` hoặc `403`, và không kiểm tra trạng thái dữ liệu trong SQLite.
- **Sau khi sửa (`server/tests/issues.api.test.ts`):** Kiểm tra chặt 4 bước liên hoàn: Student B xóa bài của Student A → `403` → gọi `GET` xác nhận bài vẫn còn nguyên trong SQLite (`200`) → Student A xóa → `204` → gọi `GET` xác nhận đã mất hẳn (`404`).

## 3. Kết quả Chạy Kiểm Thử Thực Tế (`evidence/test-output.txt`)
- **Server Unit + Supertest API:** `4 passed (4 files)`, **19/19 tests PASS** (trên `test.db` độc lập).
- **Client Component (Vitest + Testing Library + jsdom):** `1 passed`, **4/4 tests PASS**.
- **Playwright Chromium E2E (`e2e/campusfix.spec.ts`):** **1/1 PASS** (`sign up -> report issue -> add comment -> filter -> delete`).
