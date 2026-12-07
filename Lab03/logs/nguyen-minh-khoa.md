# AI Engineering Log – Nguyễn Minh Khoa (Team CampusFix)

> Student ID: DE180412 · Role: Product/Spec Owner

### 2026-12-03 – Session 3: US-03 Search, Filtering & Status Workflow (`feat/us-03-filter-workflow`)
- **Goal:** Implement room/category/status filtering, keyword search, and status workflow buttons matching `docs/PRD.md` US-03.
- **Key prompt(s):**
  > "Plan US-03 from `docs/PRD.md`. Validate query params `q`, `room`, `category`, `status` with `zod`, return 400 on invalid status/category, and add accessible filter controls in `App.tsx`."
- **What the agent did:** Added `listIssuesQuerySchema`, updated `listIssues()` in `issue-service.ts`, and added the 4-card KPI bar and filter toolbar in `client/src/App.tsx`.
- **What I checked:** Tested `GET /api/issues?q=be-301`, `?status=ARCHIVED` (`400`), and verified empty filter reset behavior in the browser.
- **What was wrong / what I changed:** Rejected Prisma `mode: 'insensitive'` on SQLite (unsupported for Unicode in SQLite) and switched to `.toLowerCase()` matching in `listIssues()`; normalized empty dropdown values so resetting filters never triggers a `400`.
- **What I learned:** Testable Given/When/Then criteria in `PRD.md` made reviewing the PR 3× faster because every edge case was already explicit.
