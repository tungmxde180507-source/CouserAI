# Session 5 Automations & MCP Extensions – CampusFix (`docs/automations.md`)

> Team CampusFix · Lead Author: Mai Xuân Tùng (`DE180507`)

## Overview of Repetitive Tasks Identified (Part A)
Across Sessions 2–4, we asked the coding agent more than 4 times to:
1. Run `npm test`, diagnose failures, and fix production code **without touching test files**.
2. Scaffold a new REST resource (`zod` schema + Prisma service with RBAC + Express router + Supertest tests).
3. Audit `git diff` against `docs/PRD.md` and `CLAUDE.md` before opening a Pull Request.
4. Open a real browser to verify UI interactions and inspect classroom/facility context.

We packaged these into **4 committed extensions** under `.claude/`, `.mcp.json`, and `mcp-campus/`.

---

## Automation 1 – Slash Command `/test-and-fix` (`.claude/commands/test-and-fix.md`)
1. **Goal:** Replace manual copy-pasting of Vitest stack traces and repeating the warning *"do not edit the test file"*.
2. **Design:** Slash command accepting an optional test file argument (`$ARGUMENTS`). Runs `npm test`, diagnoses failures, edits only `server/src/` or `client/src/`, caps retries at 3 loops, and prints a structured failure-to-fix summary table.
3. **How to run it:**
   ```text
   /test-and-fix server/tests/triage-and-rooms.api.test.ts
   ```
4. **Before vs. After:**
   | Metric | Manual prompting (Session 4) | With `/test-and-fix` (Session 5) |
   |--------|------------------------------|----------------------------------|
   | Time per Red → Green cycle | ~9 minutes (3 back-and-forth prompts) | ~2.5 minutes (single command) |
   | Risk of agent editing `tests/` | Happened once if reminder omitted | **0** — guardrail baked into command |
5. **Safety:** Explicitly forbids modifying `server/tests/`, `client/src/__tests__/`, or `e2e/`, caps execution at 3 iterations to prevent runaway token loops, and ends with `git status --short` verification.

---

## Automation 2 – Read-Only Subagent `code-reviewer` (`.claude/agents/code-reviewer.md`)
1. **Goal:** Catch missing server-side RBAC checks, missing `zod` validation, weak assertions, and icon-library violations before opening a PR.
2. **Design:** Dedicated subagent with isolated context window and restricted tool allowlist: `tools: Read, Grep, Glob, Bash` (**no `Write` or `Edit` tools**). Outputs `[HIGH | MED | LOW] [category] file:line – problem – suggested fix` and `Ready for PR: YES/NO`.
3. **How to run it:**
   ```text
   Use the code-reviewer subagent to audit my branch for US-05 Smart Triage and Rooms CRUD.
   ```
4. **Before vs. After:**
   - **Before:** The implementation agent reviewed its own code inside the same polluted context window and missed its own assumptions.
   - **After:** Fresh subagent context caught a missing `STAFF` role check on `POST /api/rooms` in < 40 seconds before we opened PR #6.
5. **Safety:** Least-privilege enforcement via `tools: Read, Grep, Glob, Bash` — the reviewer physically cannot alter files.

---

## Automation 3 – Slash Command `/new-endpoint` & Project Skill `campusfix-tdd`
- **Locations:** `.claude/commands/new-endpoint.md` & `.claude/skills/campusfix-tdd/SKILL.md`
- **Purpose:** Standardizes new CampusFix endpoints (`rooms`, `triage`, `analytics`) so every route follows `zod` → pure service → `{ "error": "..." }` error contract → isolated `test.db` Supertest suite.

---

## Extension 4 – MCP Servers (`.mcp.json` + `mcp-campus/campus-mcp-server.mjs`)
1. **Connected Official MCP:** `@playwright/mcp@latest` (`playwright`) — lets the agent launch Chromium, fill the Smart Triage modal on `http://localhost:5173`, verify duplicate warnings, and capture screenshots.
2. **Custom Stretch MCP Server (`campus-facility-weather`):**
   - File: `mcp-campus/campus-mcp-server.mjs` (~130 lines, `@modelcontextprotocol/sdk` + `zod`, `stdio` transport).
   - **3 Tools exposed:**
     - `lookup_campus_room`: Classroom building, floor, seat capacity, installed AV/HVAC equipment, and zone technician.
     - `get_campus_weather_risk`: Wraps free Open-Meteo API with an 8-second `AbortController` timeout to flag `HIGH HVAC LOAD` (≥ 34°C) or `WINDOW/CEILING LEAK WATCH` (rain ≥ 70%).
     - `estimate_repair_sla`: Returns SLA window (`4h` / `24h` / `72h`) and first-response safety checklist.
3. **Safety & Tool-Overload Mitigation:**
   - Only 2 MCP servers are registered in `.mcp.json` to avoid context/tool overload.
   - External HTTP requests in `campus-mcp-server.mjs` enforce an 8s `AbortController` timeout, log diagnostics solely to `stderr` (keeping `stdout` clean for JSON-RPC), and require zero secret API keys.
