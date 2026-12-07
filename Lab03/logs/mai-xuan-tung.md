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
