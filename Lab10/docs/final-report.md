# Final Report – CampusFix Enterprise v1.0 (Session 10 / M4)

> Course 4 – The Modern AI Software Developer (`ADLC01`) · Release Tag: `v1.0`
> Lead Engineer: **Mai Xuân Tùng (`DE180507`)**

---

## 1. Problem & Users
University students, lecturers, and facility technicians across ~120 lecture halls and computer labs (Alpha, Beta, Gamma, and Delta buildings) previously relied on scattered Zalo chat groups and paper desk logs to report broken projectors, dripping air conditioners, dead floor power sockets, and offline Wi-Fi access points.
- **Empirical pain (from interviewing 6 students and 2 technicians in Session 1):**
  - The same broken HDMI projector in room `BE-301` was reported 4 times in a single morning, while faulty sockets in `AL-204` remained unfixed for 14 days because everyone assumed someone else had reported them.
  - Reporters received zero status feedback (`Open` vs. `In Progress` vs. `Resolved`) and facility leads had no SLA visibility or classroom equipment history.

## 2. Solution – CampusFix Enterprise v1.0
Full specification: [`docs/PRD.md`](./PRD.md). Screenshots captured live via Playwright: [`../evidence/screenshots/`](../evidence/screenshots/).
- **Core Capabilities:**
  1. **Relational Full CRUD across 3 Domain Entities:** Facility `Issue` tickets, `Comment` resolution threads, and `Room` classroom equipment directories, plus immutable `AuditLog` tracking.
  2. **Smart AI Triage & Duplicate Prevention (`US-05`):** Bilingual (Vietnamese/English) fault classification (`POST /api/triage/suggest`) supporting Gemini LLM API with deterministic local NLP fallback, automatic SLA window calculation (`HIGH=4h`, `MEDIUM=24h`, `LOW=72h`), troubleshooting checklists, and live duplicate detection for active issues in the same classroom.
  3. **Multi-View Responsive Workspace (`375px` → `1440px`):** Accessible ARIA `tablist` switching across **Ticket Feed**, **3-Column Kanban Workflow**, **Campus Classrooms Directory**, **SVG Analytics & CSV Export**, and **Proof & Defense Hub**.

## 3. Architecture & Key Design Decisions
```
Browser / Mobile (375px+)
   │  React 19 + Vite + TypeScript + Semantic CSS Tokens (tokens.css) + 100% Native Inline SVGs
   ▼
REST API (Express + TypeScript + Zod Validation + Security Headers + Sliding-Window Rate Limiter)
   │  Structured JSON Logging (X-Request-Id) + Salted scrypt & Constant-Time HMAC Auth
   ▼
Prisma ORM ──► Local/CI: Isolated SQLite (dev.db / test.db / e2e.db)
           ──► Production: Managed PostgreSQL (Neon / Supabase via schema.postgres.prisma)
```
- **Lean Native Discipline:** Zero third-party icon or chart bloat—all icons and analytics bar charts are crisp native inline `<svg>` components; password hashing (`crypto.scryptSync`) and constant-time token/invite checks (`crypto.timingSafeEqual`) use Node's built-in `node:crypto`.

## 4. AI-Native Engineering Workflow
- **Context Engineering (`CLAUDE.md`):** Kept under 150 lines and updated every session with concrete rules learned from real mistakes (server-side RBAC rule in S3, test-immutability & `test.db` rule in S4, `tokens.css` rule in S6, OWASP rules in S7).
- **Plan → Build → Verify:** Every multi-file story started in Plan Mode, executed on a dedicated branch, and underwent line-by-line human diff review before merging.
- **Custom Extensions (`.claude/` & MCP):**
  - `/test-and-fix` command (caps retries at 3, forbids editing `tests/` or `e2e/`).
  - `/new-endpoint` TDD resource generator & `campusfix-tdd` skill.
  - Read-only `code-reviewer` subagent (`tools: Read, Grep, Glob, Bash` — no `Write`/`Edit`).
  - Official `@playwright/mcp` + custom `campus-facility-weather` MCP server (`mcp-campus/campus-mcp-server.mjs`) wrapping classroom metadata & Open-Meteo weather forecasts with 8s `AbortController` timeouts.

## 5. Quality, Testing & Security
- **Test Pyramid (40 Automated Tests in `Lab10` + 8 Bug-Hunt Tests in `Lab08`):**
  - **30 Server Unit & Supertest API Tests** running against an auto-provisioned isolated `test.db` (covering CRUD, `zod` 400 errors, malformed JSON, `401`/`403` RBAC ownership, Smart Triage, Room CRUD, rate limiting, security headers, `/health`, and structured logs).
  - **8 React Testing Library Component Tests** (`jsdom`) verifying multi-view tabs, modal validation, empty states, and live telemetry probes.
  - **2 Playwright Chromium E2E Flows** exercising full user journeys and capturing 6 visual proof screenshots.
- **Security Hardening (Session 7):** `0` SAST findings (`npm run security:scan` & `.semgrep.yml` in GitHub Actions CI); remediated 4 vulnerabilities at the root cause (`STAFF` invite-code escalation guard, `429` login rate limiter, CSP/`nosniff`/`DENY` headers, `500` error redaction, and CSV DDE formula sanitization).

## 6. Deployment & Operations
- **Blueprints:** `render.yaml` (Render Web Service with `healthCheckPath: /health`) + `client/vercel.json` + `server/src/lib/env.ts` fail-fast production validator.
- **Incident Drill Lesson (`docs/postmortem-drill.md`):** During the simulated `SEV1` database hostname fault, `GET /health` returning `503 {"db":"unreachable"}` immediately ruled out frontend/CORS config and guided a 6-minute recovery using sanitized `X-Request-Id` JSON logs.

## 7. Team Contribution & Role Rotation
| Member | Student ID | Role (S1–S5) | Rotated Role (S6–S10) | Key Ownership |
|--------|-----------|--------------|-----------------------|---------------|
| **Mai Xuân Tùng** | `DE180507` | Tech Lead | Security & DevOps Lead | Monorepo architecture, Auth/RBAC, TDD Comments, Smart Triage & Custom MCP, SAST/Security fixes, Ops `/health` & JSON logs, Proof Hub |
| Nguyễn Minh Khoa | `DE180412` | Product/Spec Owner | Reviewer | `PRD.md`, US-03 Search/Filter, Component tests, Cross-team PR review |
| Trần Thảo Lan | `DE180589` | QA/Test Lead | Product/Spec Owner | Test matrix, Playwright E2E setup, MVP feedback triage |
| Lê Quốc Bảo | `DE180621` | Security & DevOps Lead | Tech Lead | `.env` hygiene, CI pipeline, `RoomsDirectoryView`, PostgreSQL schema |
| Phạm Gia Huy | `DE180645` | Reviewer | QA/Test Lead | PR #2/#3 diff reviews, Weak-test audit, Bug-Hunt regression suite |

## 8. Lessons Learned & EXE101 Venture Next Steps
- **What we learned:** Coding agents fail silently on subtle invariants (shallow object spread sharing nested arrays, `Boolean("false") === true`, non-constant-time token checks, or weakening assertions). Writing failing acceptance tests *before* implementation turned the agent from an unpredictable generator into a reliable engineering multiplier.
- **EXE101 Continuation:** Deploy QR code decals on lecture podiums (`?room=BE-301`) for 5-second ticket reporting and pilot with campus Facility Operations next semester.
