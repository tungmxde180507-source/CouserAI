# AI Engineering Log – Phạm Gia Huy (Team CampusFix)

> Student ID: DE180645 · Role: Reviewer

### 2026-12-03 – Session 3: Diff Review of PR #2 (`US-02`) & PR #3 (`US-03`)
- **Goal:** Critically review every changed line in PR #2 and PR #3 against the Lab 03 diff-reading checklist before merging.
- **Key prompt(s):**
  > "Summarize which files in `git diff main...feat/us-02-auth-permissions` touch authorization or user input, so I can inspect them line by line."
- **What the agent did:** Listed all route, schema, and service diffs touching user credentials and `reporterId`.
- **What I checked:** Left 2 review comments on PR #2 (stale token handling on reload + email lowercase normalization) and verified fixes before merge.
- **What was wrong / what I changed:** Caught missing `.toLowerCase()` normalization on `loginSchema.email`, which caused login failure when a user registered with uppercase letters.
- **What I learned:** AI-generated schemas often normalize input on registration but forget the exact same normalization on login.

---

### 2026-12-07 – Session 4: Auditing AI-Generated Tests for Cheating or Tautologies
- **Goal:** Review Session 4 unit, Supertest, and Playwright tests to ensure assertions verify real business rules rather than superficial status checks.
- **Key prompt(s):**
  > "Audit `server/tests/` for weak assertions (`toBeDefined`, happy-path only, skipped tests, or mocked units under test)."
- **What the agent did:** Flagged one weak status assertion and suggested adding negative authorization (`401`/`403`) and `400` validation assertions for every route.
- **What I checked:** Confirmed `git log -p` shows `comments.api.test.ts` was not edited during the `US-04` implementation commit.
- **What was wrong / what I changed:** Added explicit check that cascading an issue delete also removes its child comments in SQLite.
- **What I learned:** Checking commit history order is the fastest way to verify TDD was actually followed rather than backfilled.
