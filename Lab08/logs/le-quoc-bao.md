# AI Engineering Log – Lê Quốc Bảo (Team CampusFix)

> Student ID: DE180621 · Role: Security & DevOps Lead

### 2026-12-03 – Session 3: Password Hashing, Token Verification & `.env` Hygiene
- **Goal:** Audit `US-02` auth implementation for secret leaks, timing attacks, and `.gitignore` coverage.
- **Key prompt(s):**
  > "Review `server/src/lib/auth.ts` and `.gitignore` for common security flaws: plaintext secrets, weak password hashing, missing payload size limits."
- **What the agent did:** Audited `auth.ts` and `app.ts`, confirming `express.json({ limit: '256kb' })` and `.env` / `*.db` exclusions.
- **What I checked:** Ran `git ls-files` to verify zero `.env` or `.db` files are tracked in git.
- **What was wrong / what I changed:** Added buffer length guard before `crypto.timingSafeEqual` so mismatched token signature lengths return `null` cleanly instead of throwing `RangeError`.
- **What I learned:** `crypto.timingSafeEqual` throws if buffer lengths differ, which can turn an invalid token `401` into an unhandled `500` if not guarded.

---

### 2026-12-07 – Session 4: GitHub Actions CI Pipeline (`.github/workflows/ci.yml`)
- **Goal:** Run lint, Prisma client generation/db push, Vitest unit/API/client tests, and Playwright Chromium E2E automatically on every push and PR.
- **Key prompt(s):**
  > "Create `.github/workflows/ci.yml` for our npm workspace monorepo running `npm ci`, Prisma setup for `test.db`, `npm run lint`, `npm test`, and Playwright Chromium `npm run test:e2e`."
- **What the agent did:** Generated `.github/workflows/ci.yml` using `actions/checkout@v4` and `actions/setup-node@v4`.
- **What I checked:** Verified every step command in `ci.yml` runs identically in a clean shell locally without relying on pre-existing `dev.db` files.
- **What was wrong / what I changed:** Agent initially forgot `npm run db:generate` before `npm run lint` in CI—without generated `@prisma/client` types on a fresh runner, `tsc --noEmit` fails. Added `npm run db:generate` right after `npm ci`.
- **What I learned:** Always trace CI steps assuming a completely blank runner with zero generated artifacts.
