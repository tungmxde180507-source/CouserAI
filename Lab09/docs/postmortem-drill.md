# Postmortem – Incident Drill: Database Credential Corruption & CORS Drift (Blameless)

- **Date / duration:** `2026-12-09 · 10:15–10:26 ICT` (`11 minutes` total; `6 minutes` to mitigation) · **Severity:** `SEV1`
- **Detected by:** `GET /health` returning HTTP `503` + structured JSON error logs (`"level":50`)

## Summary
During the Session 9 production incident drill, an injected one-character typo in `DATABASE_URL` caused all database-backed API routes (`/api/issues`, `/api/rooms`, `/api/auth/login`) to fail with HTTP `500` and flipped `GET /health` to `503`. Using structured JSON logs (`X-Request-Id` correlation) and `GET /health` output, the team isolated the DB connection failure without exposing secrets to the AI agent and restored full service in 6 minutes.

## Timeline
| Time | Event |
|------|-------|
| `10:15` | Instructor injects fault into staging/production environment configuration |
| `10:16` | Student phones show *"Failed to load issues"*; Incident Lead (Mai Xuân Tùng) declares `SEV1` |
| `10:17` | Investigator checks `GET /health` → receives `503 {"status":"degraded","db":"unreachable"}` (rules out Vercel frontend config!) |
| `10:18` | Filtered structured server logs by `"level":50`; copied 20 sanitized JSON log lines (`requestId: 7f8c...`) |
| `10:19` | Prompted coding agent with sanitized logs + `/health` output + recent change list to rank top 3 root causes |
| `10:21` | Confirmed modified `DATABASE_URL` host character in env dashboard; reverted to valid connection string and restarted service |
| `10:22` | `GET /health` returned `200 {"status":"ok","db":"ok"}`; mobile smoke test verified ticket creation & comments |
| `10:26` | Incident closed; timeline and action items recorded |

## Root cause
`DATABASE_URL` had a single character altered in the database hostname, preventing Prisma's connection pool from establishing TCP/TLS connections to the database engine.

## How we diagnosed it
1. **`GET /health` immediately halved the search space:** Because `/health` returned `503 {"db":"unreachable"}` rather than `200`, we knew immediately the fault was between Backend ↔ Database (not Vercel `VITE_API_URL` or `CORS_ORIGIN`).
2. **Evidence-based AI prompt used (with secrets stripped):**
   ```text
   Here are the last 15 JSON log lines (secrets removed):
   {"level":50,"time":"2026-12-09T03:17:12Z","requestId":"7f8c...","msg":"Can't reach database server at ep-cool-lake-typo..."}
   Here is our /health output: 503 {"status":"degraded","db":"unreachable"}.
   List the 3 most likely root causes, ranked, with evidence and exact verification step.
   ```
   - **What the agent got right:** Ranked corrupted `DATABASE_URL` hostname #1 with exact verification command.
   - **What the agent got wrong:** Suggested #3 might be an unapplied Prisma schema migration—we ruled that out because `SELECT 1` in `/health` does not touch application tables.

## Fix
Restored the exact `DATABASE_URL` value in the service environment configuration and triggered an immediate restart.

## Action items
| Action | Owner | Due |
|--------|-------|-----|
| Keep `GET /health` configured as `healthCheckPath: /health` in `render.yaml` so zero-downtime deploys block bad DB configs automatically | Mai Xuân Tùng (`DE180507`) | Done |
| Never paste raw `DATABASE_URL` strings into AI prompts; redact host/password tokens before sharing logs | Lê Quốc Bảo (`DE180621`) | Done |
| Add `validateEnv()` startup check for malformed URL prefixes (`postgresql://` or `file:`) | Phạm Gia Huy (`DE180645`) | Session 10 |
