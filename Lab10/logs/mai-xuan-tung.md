# AI Engineering Log – Mai Xuân Tùng (Team CampusFix)

> Student ID: DE180507 · Role: Tech Lead

### 2026-12-03 – Session 3: US-02 Authentication & Server-Side Ownership (`feat/us-02-auth-permissions`)
- **Goal:** Add user registration/login with hashed passwords and enforce server-side owner-only edit/delete on facility issues (`401` / `403`).
- **Key prompt(s):**
  > "Implement US-02 from docs/PRD.md following CLAUDE.md. Propose a step-by-step plan first. Use Node native `crypto.scryptSync` + HMAC-SHA256 bearer tokens (no extra auth libraries). Enforce ownership in `issue-service.ts` so `STUDENT` users can only edit/delete their own issues while `STAFF` can triage any issue."
- **What the agent did:** Created `server/src/lib/auth.ts`, `auth-schema.ts`, `auth-service.ts`, `auth-middleware.ts`, `auth-routes.ts`, and React `AuthModal.tsx`.
- **What I checked:** Inspected every diff line, verified `npm run lint` and `npm run build`, and tested `POST /api/auth/register`, unauthenticated `POST /api/issues` (`401`), and cross-user `DELETE /api/issues/:id` (`403`).
- **What was wrong / what I changed:** The initial draft compared HMAC signatures with `===` instead of `crypto.timingSafeEqual`, and checked ownership on `PUT` while forgetting `DELETE`. I extracted `assertCanModifyIssue()` in `issue-service.ts` and called it in both `updateIssue` and `deleteIssue`. Also added a rule to `CLAUDE.md` requiring server-side ownership enforcement on all mutating services.
- **What I learned:** Hiding Edit/Delete buttons in React is UX, not security—authorization rules belong in the service layer so every route and test goes through one check.

---

### 2026-12-07 – Session 4: Test-First US-04 Issue Comments & Weak-Test Hunt (`feat/us-04-issue-comments`)
- **Goal:** Build `US-04` (Issue Comments CRUD) strictly test-first (Red → Green), configure Vitest + Supertest + Playwright + GitHub Actions CI, and fix a weak test.
- **Key prompt(s):**
  > "Implement US-04 so that the failing tests in `server/tests/comments.api.test.ts` pass. You must NOT modify the test files. Use a separate `file:./test.db` database so `dev.db` is never touched."
- **What the agent did:** Implemented `comment-schema.ts`, `comment-service.ts`, `comment-routes.ts`, and `IssueDetailDrawer.tsx` comment thread UI, turning all pre-written Supertest cases green without altering `comments.api.test.ts`.
- **What I checked:** Verified git log order (`test: US-04 acceptance tests (failing)` committed before implementation), checked `git diff server/tests/comments.api.test.ts` was empty during implementation, and ran `npm test` + `npm run test:e2e`.
- **What was wrong / what I changed (Weak-Test Hunt):** In our initial `issues.api.test.ts` draft, the delete test only asserted `expect(res.status).toBeDefined()` on happy-path deletion—which would pass even on a `500` or `403`! I replaced it with explicit assertions: `expect(forbiddenRes.status).toBe(403)` when Student B attempts deletion, verify `GET /api/issues/:id` still returns `200`, then `expect(ownerRes.status).toBe(204)` when Owner A deletes and verify `GET /api/issues/:id` returns `404`.
- **What I learned:** Writing failing acceptance tests before letting the agent touch production code stops scope drift and immediately exposes weak assertions.

---

### 2026-12-08 – Session 5: Automations (`/test-and-fix`, `code-reviewer`), Custom MCP & US-05 Smart Triage
- **Goal:** Create reusable `.claude/` commands & read-only `code-reviewer` subagent, build `campus-facility-weather` MCP server, and ship `US-05` Smart AI Triage + Campus `Room` Directory CRUD.
- **Key prompt(s):**
  > "/new-endpoint triage-and-rooms — Implement `/api/triage/suggest` with bilingual keyword fallback + active room duplicate detection, and `/api/rooms` with STAFF-only mutations."
- **What the agent did:** Generated `.claude/` commands/subagent/skill, `mcp-campus/campus-mcp-server.mjs`, `triage-service.ts`, `room-service.ts`, `analytics-service.ts`, and `IssueFormModal` Smart Triage UI.
- **What I checked:** Ran `code-reviewer` subagent against the diff, verified 27/27 Vitest + Supertest + React tests pass on `test.db`, and tested duplicate room warnings in the modal.
- **What was wrong / what I changed:** Caught that `STUDENT` owners calling `PUT /api/issues/:id` could pass `assigneeId` in the update payload; added an explicit `actor.role !== 'STAFF'` guard returning `403`.
- **What I learned:** Giving a reviewer subagent a read-only tool allowlist (`Read, Grep, Glob, Bash`) in a fresh context catches authorization edge cases the coding agent overlooked.

---

### 2026-12-08 – Session 6: Multi-View Rapid UI (`Kanban`, `Rooms`, `Analytics`), Design Tokens & A11y Audit
- **Goal:** Explore two distinct UI layouts, integrate both against real `/api/issues`, `/api/rooms`, and `/api/analytics` endpoints, enforce `client/src/styles/tokens.css`, and audit `375px` mobile + keyboard accessibility.
- **Key prompt(s):**
  > "Integrate `KanbanBoardView`, `AnalyticsAndAuditView`, and `RoomsDirectoryView` into `App.tsx` using ARIA `role='tablist'` tabs, semantic tokens in `client/src/styles/tokens.css`, and zero external icon/chart packages."
- **What the agent did:** Built the 4-tab workspace (`Ticket Feed`, `Kanban Board`, `Classrooms`, `Analytics & Audit`), inline SVG bar charts, CSV export, and `.skip-link`.
- **What I checked:** Verified keyboard `Tab` focus order, WCAG AA badge contrast (`≥ 7.1:1`), `375px` responsive layout, and ran all 29 Vitest/Supertest/Component tests.
- **What was wrong / what I changed:** Initial CSV export concatenated raw strings, risking Excel formula injection (`=CMD|...`); added `sanitizeCsvCell()` prefixing leading `=`, `+`, `-`, `@` with `'`.
- **What I learned:** App generators accelerate layout exploration, but integrating into real API contracts, accessibility roles, and security sanitization still requires human engineering review.

---

### 2026-12-09 – Session 7: Security Audit, SAST Scan & 4 Root-Cause Remediations
- **Goal:** Run SAST + `npm audit` + OWASP review on CampusFix, triage false positives vs real risks, and fix ≥ 3 vulnerabilities at the root cause with regression tests and CI enforcement.
- **Key prompt(s):**
  > "Do a security review of CampusFix focusing on broken access control, privilege escalation, brute-force auth, XSS, SQLi, security headers, and verbose error leaks. Do not change code yet—output file:line, exploit scenario, and minimal root-cause fix."
- **What the agent did:** Flagged 5 findings; 4 were real vulnerabilities (`STAFF` self-registration escalation, unthrottled `/api/auth/login`, missing CSP/clickjacking headers, raw `500` `err.message` exposure) and 1 was a false positive (`prisma.$queryRaw\`SELECT 1\`` static literal).
- **What I checked:** Verified each fix with dedicated Supertest cases in `server/tests/security.api.test.ts` (32/32 tests green) and ran `npm run security:scan` (`0 SAST findings`).
- **What was wrong / what I changed:** Rejected the agent's false positive on `$queryRaw\`SELECT 1\`` instead of deleting the health check, and ensured `verifyStaffInvite()` uses `crypto.timingSafeEqual` rather than `===`.
- **What I learned:** AI security reviews catch subtle privilege-escalation paths quickly, but human triage is essential to separate static-literal false positives from exploitable bugs.

---

### 2026-12-09 – Session 8: Cross-Team Review Study (Human vs. AI) & 5-Bug Hunt Systematic Debugging
- **Goal:** Conduct an empirical comparison of human vs. AI code review on PR #6 (268 lines) and fix all 5 seeded bugs in `bug-hunt/` using *reproduce → isolate → hypothesise → fix → regression test*.
- **Key prompt(s):**
  > "Bug #5: Creating a task with tag `urgent` causes subsequent untagged tasks to also have `urgent`. First write a failing Supertest case in `tests/bug-hunt-regression.test.js` that reproduces this. Do not fix anything yet."
- **What the agent did:** Wrote failing reproduction tests for all 5 bugs in `bug-hunt/tests/bug-hunt-regression.test.js`, then applied minimal root-cause fixes in `src/app.js` and `src/store.js`.
- **What I checked:** Verified all 8/8 tests (`3 basic + 5 regression`) pass in `Lab08/bug-hunt`, and compiled precision metrics (`Human 100%` vs `AI 66.7%`) in `docs/review-comparison.md`.
- **What was wrong / what I changed:** On Bug #5, a naive shallow spread `{ ...DEFAULT_TASK }` still shared `DEFAULT_TASK.tags` array by reference! I eliminated the mutable `DEFAULT_TASK` singleton and allocated `tags: Array.isArray(tags) ? [...tags] : []` per task.
- **What I learned:** Always review a PR as a human BEFORE running AI review so you don't get anchored on local syntax findings and miss cross-screen UX bugs.

---

### 2026-12-09 – Session 9: Production Readiness (`PostgreSQL`, `/health`, JSON Logs, Runbook & Incident Drill)
- **Goal:** Prepare CampusFix for Vercel + Render + Neon PostgreSQL deployment with fail-fast environment validation, `GET /health` DB probe, structured JSON request logging (`X-Request-Id`), Runbook, and Incident Drill Postmortem.
- **Key prompt(s):**
  > "Add `validateEnv()` fail-fast checks for production secrets, `GET /health` returning `{ status: 'ok', db: 'ok' }` (or `503` on DB failure), and structured JSON request logging with `X-Request-Id` correlation without breaking existing `/api/health` tests."
- **What the agent did:** Created `server/src/lib/env.ts`, `server/src/middleware/logger-middleware.ts`, `server/prisma/schema.postgres.prisma`, `render.yaml`, `client/vercel.json`, `docs/runbook.md`, and `docs/postmortem-drill.md`.
- **What I checked:** Verified 36/36 automated tests pass (including `ops-health-and-logging.api.test.ts` testing `/health`, `X-Request-Id`, `STAFF`-only `/api/ops/logs`, and `validateEnv()` fail-fast throws).
- **What was wrong / what I changed:** Ensured `Authorization` headers and request bodies are never written to the structured JSON log stream, preventing credential leaks in Render log viewers.
- **What I learned:** `GET /health` with a real `SELECT 1` DB check is the fastest incident triage tool—it immediately separates frontend/CORS issues from backend/database outages.

---

## Final Reflection (Session 10) — Mai Xuân Tùng (`DE180507`)

### 1. How my way of working with the coding agent changed from Session 1 to Session 9
In Session 1 (`team-board-vague`), giving an open-ended prompt produced an unrequested backend with stored XSS (`innerHTML`), crashed on malformed JSON, and invented a 4th column. By Sessions 4–9, I stopped treating the agent as an autonomous app builder and treated it as a fast junior engineer working inside hard rails: every feature began with Given/When/Then criteria in `docs/PRD.md`, a `< 150`-line `CLAUDE.md`, Plan Mode review before multi-file edits, failing Supertest cases committed *before* production code, and a read-only `code-reviewer` subagent check before merging.

### 2. Where the agent saved huge time vs. where it cost time
- **Saved huge time:** Scaffolding repetitive full-stack plumbing (`zod` schemas + Express routes + TypeScript types + accessible React modals + SVG bar charts in Sessions 5–6) took ~20 minutes instead of an entire afternoon, leaving time to focus on RBAC edge cases and UX polish.
- **Cost time:** In Session 8 Bug Hunt #5 and Session 7 Security Review, the agent's first instincts were subtly wrong—suggesting a shallow `{ ...DEFAULT_TASK }` copy that still leaked a shared `tags` array reference, and raising a false-positive SQL injection alarm on a static ``prisma.$queryRaw`SELECT 1` `` health query. Verifying hypotheses with reproduction tests before accepting patches prevented wasted debugging cycles.

### 3. Code I can explain line by line
I can walk line by line through every layer of CampusFix:
- **Authentication & Cryptography (`server/src/lib/auth.ts`):** 16-byte random salt generation, `crypto.scryptSync` derivation, base64url JWT-style HMAC-SHA256 signing, and length-guarded `crypto.timingSafeEqual` verification.
- **Authorization & Services (`server/src/services/issue-service.ts`, `room-service.ts`, `comment-service.ts`):** Why `assertCanModifyIssue` checks `actor.role === 'STAFF' || issue.reporterId === actor.id` on the server and why `assigneeId` mutations require `STAFF`.
- **Smart Triage & Resilience (`server/src/services/triage-service.ts`):** `AbortController` 4.5s timeout around optional Gemini LLM calls with seamless fallback to our bilingual keyword/SLA classifier and active-room duplicate query.
- **Security & Operations (`security-middleware.ts`, `logger-middleware.ts`, `env.ts`):** Sliding-window login rate limiting (`429`), CSP/`nosniff`/`DENY` headers, `X-Request-Id` JSON logging, and fail-fast startup validation.

### 4. My 5 personal rules for using coding agents from now on
1. **Never let an agent write implementation code before locking testable acceptance criteria (and failing tests for critical paths).**
2. **Never allow an agent to modify files under `tests/` or `e2e/` while fixing a bug without explicit human approval.**
3. **Use separate, read-only subagent contexts (`Read, Grep, Glob, Bash`) to review diffs—never ask the same context that wrote the code to grade its own work.**
4. **Enforce all security, ownership, and validation invariants on the server (`zod` + service-layer RBAC), regardless of what buttons the UI hides.**
5. **Read every changed line of `git diff` before committing: if I cannot explain a line at Demo Day, it does not enter `main`.**
