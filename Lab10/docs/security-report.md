# Security Report – Team CampusFix (Session 7)

> Coordinated by: Mai Xuân Tùng (`DE180507` – Security & DevOps Lead after Session 6 Role Rotation)

## 1. Scans run
| Tool | Command | Date | # findings |
|------|---------|------|-----------|
| Semgrep / Project SAST | `semgrep scan --config .semgrep.yml` & `npm run security:scan` | 2026-12-09 | 1 medium (`x-powered-by`), 0 SQLi/XSS |
| npm audit | `npm audit --workspaces` | 2026-12-09 | Dev-only transitive advisories in `jsdom` / `esbuild` (0 runtime prod deps) |
| Manual & Agent `/security-review` | Custom OWASP Top 10 prompt on `server/src/` & `client/src/` | 2026-12-09 | 5 raw findings (4 valid real issues, 1 false positive) |

## 2. Findings overview & Triage Table
| Source | Finding | File:line | Real issue? | Severity | Decision |
|--------|---------|-----------|-------------|----------|----------|
| Agent Review | Public `/api/auth/register` accepted `role: "STAFF"` without verification | `server/src/services/auth-service.ts:6` | **Yes** | **High** | **Fix now (Fix #1)** |
| Agent Review | `/api/auth/login` had no brute-force rate limit | `server/src/routes/auth-routes.ts:29` | **Yes** | **High** | **Fix now (Fix #2)** |
| SAST Scan | Express exposed `X-Powered-By` and lacked CSP / clickjacking headers | `server/src/app.ts:10` | **Yes** | **Medium** | **Fix now (Fix #3)** |
| Manual Audit | 500 error fallback returned raw `err.message` to HTTP clients | `server/src/app.ts:44` | **Yes** | **Medium** | **Fix now (Fix #4)** |
| Agent Review | Flagged `prisma.$queryRaw\`SELECT 1\`` in `/api/health` as SQL injection | `server/src/app.ts:19` | **False positive** | Low | **Ignore** — Tagged template `$queryRaw` uses static literal `'SELECT 1'` with zero user input |
| `npm audit` | Transitive dev-dependency warning in `jsdom`/`vite` dev server | `package-lock.json` | Dev-only | Low | **Document** — Not shipped in production Express runtime; production serves static built assets |

### Manual 5-Point Verification Checklist (Lab 07 Part B)
1. **Cross-user ID tampering (`PUT/DELETE /api/issues/:id` & `/api/comments/:id`):** Enforced server-side via `assertCanModifyIssue` & `assertCanModifyComment` (`403` tested).
2. **Password storage:** Salted `crypto.scryptSync` (`16-byte` random salt + `64-byte` key) + `crypto.timingSafeEqual`.
3. **Secrets in git history:** Checked `git log -p` — zero API keys or `.env` files committed.
4. **XSS (`dangerouslySetInnerHTML`):** 0 occurrences across all `.tsx` files (verified by `scripts/security-scan.mjs`).
5. **Stack traces / internal errors:** Sanitized in `app.ts` global error handler (Fix #4).

---

## 3. Root-Cause Fixes Implemented (4 Fixes)

### Fix 1 – Block Unauthorized `STAFF` Privilege Escalation on Registration
- **File / lines:** `server/src/services/auth-service.ts:6-24`, `server/src/schemas/auth-schema.ts:18`
- **Category:** Broken Access Control (OWASP A01)
- **Risk:** Any student could send `{"role":"STAFF"}` to `POST /api/auth/register` and gain technician privileges to modify or delete any ticket or classroom in the university.
- **Change (before → after):**
```diff
+ if (input.role === 'STAFF' && !verifyStaffInvite(input.staffInviteCode)) {
+   throw new ServiceError(403, 'Forbidden: valid staff invite code is required to register as STAFF');
+ }
  const user = await prisma.user.create({ ... });
```
- **Why this fixes the root cause:** Enforces constant-time verification (`crypto.timingSafeEqual`) against `process.env.STAFF_INVITE_CODE` on the server before creating elevated accounts.
- **Regression test:** `server/tests/security.api.test.ts` (`Fix #1`).

### Fix 2 – Sliding-Window Login Rate Limiter (`429 Too Many Requests`)
- **File / lines:** `server/src/middleware/security-middleware.ts:31-58`, `server/src/routes/auth-routes.ts:34`
- **Category:** Identification & Authentication Failures (OWASP A07)
- **Risk:** Attackers could brute-force 6-character student passwords against `/api/auth/login` at hundreds of requests per second.
- **Change (before → after):**
```diff
- authRouter.post('/login', async (req: Request, res: Response) => {
+ authRouter.post('/login', loginRateLimiter, async (req: Request, res: Response) => {
```
- **Why this fixes the root cause:** Tracks per-IP + normalized-email attempt buckets in a 15-minute window, returning HTTP `429` with `Retry-After` after 8 attempts.
- **Regression test:** `server/tests/security.api.test.ts` (`Fix #2`).

### Fix 3 – Strict HTTP Security Headers & Server Fingerprint Removal
- **File / lines:** `server/src/middleware/security-middleware.ts:15-29`, `server/src/app.ts:14-15`
- **Category:** Security Misconfiguration (OWASP A05)
- **Risk:** Missing `X-Frame-Options` allowed clickjacking iframes; missing `X-Content-Type-Options: nosniff` and `Content-Security-Policy` weakened browser XSS defenses.
- **Re-scan result:** `npm run security:scan` → `PASSED — 0 SAST findings detected`; verified in `security.api.test.ts` (`Fix #3`).

### Fix 4 – Redact Internal `500` Error Messages from Client Responses
- **File / lines:** `server/src/app.ts:52-63`
- **Category:** Security Misconfiguration / Information Disclosure
- **Change (before → after):**
```diff
- res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
+ const status = err.status && err.status >= 400 && err.status < 500 ? err.status : 500;
+ const safeMessage = status < 500 ? err.message : 'Internal server error';
+ res.status(status).json({ error: safeMessage });
```

## 4. Prevention
- **CI Security Gate:** Added `npm run security:scan` and `semgrep/semgrep` container job to [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).
- **`CLAUDE.md` Security Rules:** Added dedicated `## Security rules (added in Session 7)` section in [`CLAUDE.md`](../CLAUDE.md).
