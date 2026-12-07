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
