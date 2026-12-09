# Runbook – CampusFix (Session 9 Release Candidate M3)

## Service overview
- **Frontend URL (Vercel blueprint):** `https://campusfix-fpt.vercel.app` (Local: `http://localhost:5173`)
- **Backend URL (Render blueprint):** `https://campusfix-api.onrender.com` (Local: `http://localhost:3000`)
- **Health check:** `GET /health` → `200 { "status": "ok", "db": "ok", "service": "campusfix-server", "version": "1.0.0" }`
- **Hosting:** Vercel (`client/`) + Render Web Service (`server/`) · **Database:** Neon Managed PostgreSQL (`schema.postgres.prisma`) / SQLite locally (`schema.prisma`)
- **On-call owners:** Mai Xuân Tùng (`DE180507` – Security & DevOps Lead), Lê Quốc Bảo (`DE180621` – Tech Lead)

## Run locally
```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:push
npm run seed
npm run dev
```

## Environment variables
| Name | Where set | Purpose |
|------|-----------|---------|
| `NODE_ENV` | Render env (`production`) | Enables fail-fast secret checks in `server/src/lib/env.ts` |
| `DATABASE_URL` | Render env (Neon PostgreSQL URL) | Prisma database connection string |
| `JWT_SECRET` | Render env (≥ 32 random chars) | Signs HMAC-SHA256 authentication tokens |
| `STAFF_INVITE_CODE` | Render env | Protects `STAFF` registration against privilege escalation |
| `CORS_ORIGIN` | Render env | Allowed Vercel frontend origin |
| `GEMINI_API_KEY` | Render env (optional) | Live Gemini LLM triage (gracefully falls back to local classifier if omitted) |
| `VITE_API_URL` | Vercel env | Public Render backend base URL |

## Deploy
1. Open PR into `main` → wait for GitHub Actions CI (`lint`, `security:scan`, `test`, `test:e2e`, `semgrep`) to pass green.
2. Squash-merge PR into `main` → triggers automatic deploy on Render (`render.yaml`) and Vercel (`client/vercel.json`).
3. Verify deployment within 2 minutes:
   - `curl -i https://campusfix-api.onrender.com/health` → verify HTTP `200`, `"db": "ok"`, and `X-Request-Id` header.
   - Open frontend on a `375px` mobile screen and run Sign In → Filter → Comment check.

## Roll back
1. **Config / Env Fault:** Render Dashboard → *Environment* → revert recent env change → click *Save, Rebuild, and Deploy* (< 60s).
2. **Bad Code Deploy:**
   - Render Dashboard → *Events* → click **Rollback to this deploy** on the previous green build, OR
   - Git revert: `git revert <bad-commit-sha> && git push origin main`.

## Known issues / common alerts
| Symptom | Likely cause | First action |
|---------|-------------|--------------|
| `GET /health` returns `503 {"db":"unreachable"}` | Corrupted `DATABASE_URL` or Neon DB credentials rotated | Inspect Render JSON logs (`"level":50`); verify `DATABASE_URL` in Render env |
| Server exits immediately on startup | Missing `JWT_SECRET` / `CORS_ORIGIN` (`validateEnv` fail-fast) | Read startup `[env] Fail-fast` message in Render logs; restore missing variable |
| Frontend shows network error while `GET /health` returns `200` | `CORS_ORIGIN` mismatch on Render OR wrong `VITE_API_URL` on Vercel | Check browser DevTools Network tab + CORS headers; verify `CORS_ORIGIN` & `VITE_API_URL` |
| First request after 20 min takes ~40 s | Render free-tier cold start | Warm `/health` 10 minutes before live Demo Day |
