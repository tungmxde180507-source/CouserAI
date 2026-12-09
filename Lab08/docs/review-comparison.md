# Review Comparison Report – Team CampusFix (Session 8)

> Mini research question: **How does AI code review compare with human code review on our real code?**

## 1. Setup
- **PR reviewed:** PR #6 `feat/us-05-smart-triage-and-rooms` (268 changed lines across 9 files) — cross-reviewed with Partner Team B.
- **Human reviewers:** Mai Xuân Tùng (`DE180507`), Nguyễn Minh Khoa (`DE180412`), Phạm Gia Huy (`DE180645`); **time spent:** `22 minutes`.
- **AI reviewer:** `.claude/agents/code-reviewer.md` subagent (`Read, Grep, Glob, Bash` prompt matching `docs/PRD.md`); **time spent:** `45 seconds` generation + `6 minutes` human verification.

## 2. Results
| # | Comment summary | Category | Found by (Human / AI / Both) | Valid? (Y/N) | Severity (H/M/L) |
|---|-----------------|----------|------------------------------|--------------|------------------|
| 1 | `PUT /api/issues/:id` allowed `STUDENT` owner to pass `assigneeId` and assign technicians without `STAFF` role | `security` | **Both** | Y | **H** |
| 2 | `fetch()` to Gemini API in `triage-service.ts` lacked an `AbortController` timeout, hanging ticket form if upstream stalled | `performance` | **AI** | Y | **H** |
| 3 | CSV export did not escape leading `=`, `+`, `-`, `@` characters (Excel DDE formula injection) | `security` | **Human** | Y | **M** |
| 4 | `RoomsDirectoryView` filter jump kept active `statusFilter="RESOLVED"`, confusing users when clicking *View Room Tickets* for open faults | `ux` | **Human** | Y | **M** |
| 5 | Missing test assertion verifying `AuditLog` entry creation when `STAFF` claims a ticket | `tests` | **AI** | Y | **M** |
| 6 | Duplicate error-mapping helper `handleError(res, err)` repeated across 3 route files | `readability` | **Both** | Y | **L** |
| 7 | Claimed `prisma.$queryRaw\`SELECT 1\`` in `/api/health` was vulnerable to SQL injection | `security` | **AI** | **N** (False positive) | L |
| 8 | Claimed `crypto.scryptSync` blocked the event loop catastrophically and demanded external native C++ `bcrypt` | `performance` | **AI** | **N** (Over-engineering at campus scale) | L |

## 3. Summary numbers
- **Human comments:** `4` (`valid: 4`, precision `100%`)
- **AI comments:** `6` (`valid: 4`, false positives: `2`, precision `66.7%`)
- **Overlap (found by both):** `2`
- **Categories where humans were better:** Multi-step UX state interactions (`#4`) and downstream business-context security like Excel CSV formula opening by university administrators (`#3`).
- **Categories where AI was better:** Defensive I/O timeouts (`AbortController` on external `fetch`, `#2`) and spotting missing test coverage against spec acceptance criteria (`#5`) in under 1 minute.

## 4. Examples
- **One comment AI made that humans missed:**
  > `"[HIGH] [performance] server/src/services/triage-service.ts:161 – External fetch() to generativelanguage.googleapis.com has no AbortController signal; if the upstream endpoint hangs, the student's triage request blocks indefinitely instead of falling back to classifyLocally()."`
- **One comment humans made that AI missed:**
  > `"[ux] client/src/App.tsx:268 – When a user has 'Resolved' selected in the status filter and clicks 'View Room Tickets' on a classroom with 2 active issues, the feed switches to BE-301 but shows 0 active issues because statusFilter wasn't reset."`
- **One AI comment that was wrong (false positive):**
  > `"[HIGH] [security] server/src/app.ts:28 – Raw SQL execution via prisma.$queryRaw poses SQL injection risk."` *(Wrong: tagged template literal ``prisma.$queryRaw`SELECT 1` `` sends a static constant query with zero interpolated variables.)*

## 5. Our heuristics for trusting AI review (5 data-backed rules)
1. **Run human review FIRST, AI review SECOND:** Reading the diff cold prevents anchoring bias so humans still notice multi-screen UX and product-domain flaws.
2. **High trust on mechanical & local invariants:** Trust AI highly for missing `AbortController` timeouts, unhandled Promise branches, missing `zod` fields, and missing negative test cases.
3. **Verify every AI security alarm against actual data flow:** ~1 in 3 AI security warnings in our study was a keyword-triggered false positive (`$queryRaw` on a constant string).
4. **Low trust on cross-component UX & dependency advice:** AI frequently recommends unnecessary npm packages (`bcrypt`, icon libraries) that violate `CLAUDE.md` lean constraints.
5. **Never auto-apply AI review patches without a failing regression test:** Every valid High/Medium finding must first become a failing test in `server/tests/` or `client/src/__tests__/`.
