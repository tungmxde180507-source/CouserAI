# Lab 04 – Testing with AI (Session 4)

## Bàn giao trong folder `Lab04/`
- **Test Setup:** Vitest + Supertest (`server/`, chạy trên `test.db` độc lập), Vitest + `@testing-library/react` + `jsdom` (`client/`), Playwright E2E (`playwright.config.ts`, `e2e/`).
- **Feature 3 Test-First (`US-04` – Issue Comments CRUD):** Viết bộ kiểm thử `server/tests/comments.api.test.ts` trước khi code chức năng bình luận (`GET/POST /api/issues/:issueId/comments`, `PUT/DELETE /api/comments/:id` + giao diện `IssueDetailModal.tsx`).
- **23 Unit/API/Component Tests + 1 Playwright E2E:**
  - `server/tests/health.test.ts` (1 test)
  - `server/tests/auth-and-schemas.unit.test.ts` (5 unit tests)
  - `server/tests/issues.api.test.ts` (7 Supertest API tests)
  - `server/tests/comments.api.test.ts` (6 TDD Supertest API tests)
  - `client/src/__tests__/App.test.tsx` (4 React component tests)
  - `e2e/campusfix.spec.ts` (1 Playwright Chromium E2E: `Sign Up → Report Issue → Comment → Filter → Delete`)
- **Weak-Test Hunt:** Phát hiện và sửa bài test xóa yếu (`toBeDefined()` → kiểm tra `403` + toàn vẹn DB + `204` + `404`), ghi nhận tại `docs/notes/us-04-tdd-and-weak-test.md` và `logs/mai-xuan-tung.md`.
- **GitHub Actions CI:** `.github/workflows/ci.yml`.

## Cài đặt, Chạy & Kiểm thử (`Lab04`)
```bash
npm install
npm run db:generate
npm run db:push
npm run seed
npm test          # 23 unit + API + component tests
npm run test:e2e  # 1 Playwright Chromium E2E test
npm run dev       # Server (3000) + Client (5173)
```
