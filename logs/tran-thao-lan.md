# AI Engineering Log – Trần Thảo Lan (Team CampusFix)

> Student ID: DE180589 · Role: QA/Test Lead

### 2026-12-03 – Session 3: Verification Matrix for US-02 & US-03
- **Goal:** Build a manual verification checklist for PR #2 and PR #3 covering boundary inputs (empty title, 1-char room code, invalid status query, cross-user edit).
- **Key prompt(s):**
  > "Read `docs/PRD.md` US-01..US-03 and list boundary test cases that could break our `zod` schemas or SQLite queries."
- **What the agent did:** Generated 12 boundary checks including malformed JSON bodies and whitespace-only titles.
- **What I checked:** Verified malformed JSON (`{bad`) against `app.ts` error middleware → returns `400 { "error": "Malformed JSON request body" }` instead of crashing like Lab 01's vague app.
- **What was wrong / what I changed:** Agent initially suggested testing a `DELETE` without checking whether the record remained in SQLite after a `403`; added DB persistence verification after rejected requests.
- **What I learned:** A rejected mutation test is incomplete unless you verify the database state did not change.

---

### 2026-12-07 – Session 4: Test Setup, TDD Suite & Playwright E2E
- **Goal:** Configure isolated `test.db` for Vitest + Supertest and write the Playwright E2E user journey in `e2e/campusfix.spec.ts`.
- **Key prompt(s):**
  > "Configure Playwright `webServer` in `playwright.config.ts` to boot both server (`3000`) and client (`5173`) against `e2e.db`, and write one E2E test using `getByRole` / `getByLabel`: sign up → report issue → add comment → filter → delete."
- **What the agent did:** Created `playwright.config.ts`, `server/tests/setup.ts`, and `e2e/campusfix.spec.ts`.
- **What I checked:** Confirmed `dev.db` timestamp/rows did not change after running `npm test` and `npm run test:e2e`.
- **What was wrong / what I changed:** Replaced brittle `.locator('.btn-primary')` in an initial Playwright draft with `page.getByRole('button', { name: /report issue/i })` so UI class refactors don't break E2E.
- **What I learned:** Role-based Playwright locators test accessibility and functionality at the same time.
