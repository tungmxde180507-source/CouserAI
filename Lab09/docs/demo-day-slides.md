# CampusFix v1.0 – Demo Day Slide Deck (8 Slides · Session 10 Ready)

## Slide 1 – Problem & Users
- **Users:** 4,000+ university students, lecturers, and 12 facility technicians across Alpha, Beta, Gamma & Delta buildings.
- **Pain (from 8 user interviews):** Broken classroom projectors, dripping AC units, and dead power sockets reported in scattered chat groups caused 4× duplicate reports in `BE-301` while hazards in `AL-204` went unfixed for 2 weeks with zero SLA visibility.

## Slide 2 – Solution: CampusFix Enterprise v1.0
- **One-sentence value prop:** Transparent campus facility issue tracker with **Smart AI Triage & Duplicate Prevention**, **4h/24h/72h SLA tracking**, **Kanban technician dispatch**, and **live classroom equipment inventory**.

## Slide 3 – Live Demo Flow (3 Minutes)
1. **Student mobile (`375px`):** Search `BE-301` → open Report Issue → type *"Máy lạnh rò nước bàn đầu"* → click **Smart AI Triage** → see instant `HVAC / HIGH (4h SLA)` + live duplicate warning!
2. **Facility Staff (`Kanban` & `Classrooms`):** Claim ticket → move across Kanban (`Open` → `In Progress` → `Resolved`) → post resolution comment → export sanitized CSV in `Analytics & Audit`.
3. **Teacher Proof Center:** Open built-in **Evidence & Verification Hub** showing prompts, rejected diffs, 40+ automated tests, and live `/health` + `X-Request-Id` telemetry.

## Slide 4 – Architecture
- **Frontend:** React 19 + Vite + TypeScript + Semantic Design Tokens (`tokens.css`) + 100% Native Inline SVGs (Vercel).
- **Backend:** Node.js + Express + TypeScript + `zod` + Structured JSON Logging + Rate Limiting & Security Headers (Render).
- **Data & AI:** Prisma ORM (SQLite local/test isolation + Neon PostgreSQL prod) + Gemini API with deterministic bilingual NLP fallback + Custom `campus-facility-weather` MCP Server.

## Slide 5 – Disciplined Human-Agent Engineering
- **Context & Guardrails:** `< 150`-line `CLAUDE.md` updated every session + Plan Mode before multi-file edits.
- **Automations (`.claude/`):** `/test-and-fix` command, `/new-endpoint` TDD generator, read-only `code-reviewer` subagent (`Read, Grep, Glob, Bash`), Playwright MCP & Custom Campus Weather MCP.
- **Mistake Caught:** Rejected agent's shallow `{ ...DEFAULT_TASK }` fix and non-constant-time token comparison (`===` → `crypto.timingSafeEqual`).

## Slide 6 – Quality, Security & Operations
- **Testing & CI:** 40+ automated tests (Vitest Unit + Supertest API on isolated `test.db` + React Testing Library + Playwright Chromium E2E) running in GitHub Actions.
- **Security:** 0 SAST findings (`scripts/security-scan.mjs` + `.semgrep.yml`); 4 root-cause fixes (`STAFF` escalation guard, `429` login rate limiter, CSP/nosniff/DENY headers, `500` error redaction).
- **Operations:** `GET /health` DB probe, `X-Request-Id` JSON logs, Runbook, and 6-minute SEV1 Incident Drill mitigation.

## Slide 7 – Team & Role Rotation
- **Mai Xuân Tùng (`DE180507`):** Tech Lead (S1–S5) → Security & DevOps Lead (S6–S10) — Architecture, Auth/RBAC, TDD Comments, Smart Triage, Security & Ops.
- Full team rotation across Product/Spec, QA/Test, Security/DevOps, and Reviewer roles.

## Slide 8 – Lessons Learned & EXE101 Venture Roadmap
- **Key Lesson:** Coding agents multiply velocity 4× only when paired with testable specs (`PRD.md`), TDD Red→Green commits, and ruthless line-by-line diff review.
- **Next for EXE101:** QR stickers per classroom podium pre-filling `?room=BE-301` + IoT smart-meter power alert webhooks.
