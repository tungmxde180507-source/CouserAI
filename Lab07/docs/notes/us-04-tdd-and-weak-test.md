# Session 4 Notes – Test-First US-04 & Weak-Test Hunt

## 1. Test-First Evidence (TDD Red → Green)
- **Red commit:** `test: US-04 acceptance tests (failing)` added `server/tests/comments.api.test.ts` (6 acceptance criteria covering `400` empty comment, `401` unauthenticated, `404` missing issue, `201`/`200` create & list, and `403` cross-user edit/delete). All 6 failed against `app.ts` prior to implementation.
- **Green commit:** `feat(US-04): implement issue comments CRUD and detail modal UI` implemented `comment-schema.ts`, `comment-service.ts`, `comment-routes.ts`, and `IssueDetailModal.tsx` **without modifying `server/tests/comments.api.test.ts`**.

## 2. Weak-Test Hunt (Found & Fixed)
- **Weak test found during initial draft:**
  ```ts
  const res = await request(app).delete(`/api/issues/${id}`).set('Authorization', `Bearer ${token}`);
  expect(res.status).toBeDefined();
  ```
- **Why it was weak:**
  1. `toBeDefined()` passes for **any** HTTP status code (`500`, `404`, `403`, `200`).
  2. It only checked the happy-path caller and never tested whether an unauthorized student (`Student B`) was blocked (`403`), nor did it verify whether the row remained in SQLite after a rejected delete or disappeared after an authorized delete.
- **Fixed test (`server/tests/issues.api.test.ts`):**
  1. Student B calls `DELETE /api/issues/:id` → asserts `expect(forbidden.status).toBe(403)`.
  2. Immediately calls `GET /api/issues/:id` → asserts `200` and unchanged title in SQLite.
  3. Owner Student A calls `DELETE /api/issues/:id` → asserts `expect(deleted.status).toBe(204)`.
  4. Immediately calls `GET /api/issues/:id` → asserts `404`.
