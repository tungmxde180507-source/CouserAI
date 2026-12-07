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
