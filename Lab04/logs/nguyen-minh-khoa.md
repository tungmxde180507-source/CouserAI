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

---

### 2026-12-07 – Session 4: Client Component Tests for Filter & Validation Flows
- **Goal:** Add React Testing Library tests in `client/src/__tests__/App.test.tsx` verifying empty state, form validation errors, and issue rendering.
- **Key prompt(s):**
  > "Write Vitest + `@testing-library/react` tests for `App` and `IssueFormModal` using `getByRole` and `getByLabelText`—no CSS class selectors."
- **What the agent did:** Created component tests mocking `fetch` at the boundary while testing real React state, modal validation, and error alerts.
- **What I checked:** Ran `npm run test:client` and confirmed tests fail when validation in `IssueFormModal.tsx` is commented out.
- **What was wrong / what I changed:** Removed an agent-suggested test that mocked `IssueFormModal` itself (mocking the unit under test) and tested the real form submission instead.
- **What I learned:** Mock only external boundaries (`fetch`), never the component whose behavior you want to verify.
