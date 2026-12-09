# Lab 05 – Extending Your Agent: Commands, Subagents & MCP (Session 5)

## Bàn giao trong folder `Lab05/`
1. **Agent Automations & Skills (`.claude/`):**
   - `.claude/commands/test-and-fix.md` — Slash command `/test-and-fix` tự chạy Vitest và sửa lỗi mã nguồn (cấm sửa file test, giới hạn 3 vòng lặp).
   - `.claude/commands/new-endpoint.md` — Slash command `/new-endpoint` dựng nhanh route + `zod` + service + Supertest theo TDD.
   - `.claude/agents/code-reviewer.md` — Read-only Subagent (`tools: Read, Grep, Glob, Bash`) kiểm toán PR theo PRD & RBAC.
   - `.claude/skills/campusfix-tdd/SKILL.md` — Project skill khóa kỷ luật TDD & Native Inline SVG.
2. **MCP Integration & Custom MCP Server (`.mcp.json` + `mcp-campus/`):**
   - Tích hợp `@playwright/mcp@latest` và **Custom MCP Server `campus-facility-weather`** (`mcp-campus/campus-mcp-server.mjs`) cung cấp 3 tools: `lookup_campus_room`, `get_campus_weather_risk` (Open-Meteo API + 8s timeout), `estimate_repair_sla`.
3. **Write-up:** [`docs/automations.md`](./docs/automations.md) & Bằng chứng thực hiện [`evidence/session05-evidence.md`](./evidence/session05-evidence.md).
4. **Feature 4 & Mở rộng quy mô hệ thống (`US-05` + `Room` CRUD + `AuditLog` + `Analytics`):**
   - `POST /api/triage/suggest` — **Smart AI Triage & Duplicate Check** (hỗ trợ Gemini LLM API kèm bộ phân loại song ngữ Việt/Anh fallback 100% không gián đoạn, tự động cảnh báo sự cố đang mở trùng phòng học).
   - Thực thể mới `Room` (`/api/rooms` CRUD phân quyền `STAFF`), `AuditLog`, Upvotes (`Affected (n)`), phân công kỹ thuật viên (`Claim Ticket`), và `GET /api/analytics`.

## Chạy & Kiểm thử (`Lab05`)
```bash
npm install
npm run db:generate
npm run db:push
npm run seed
npm test          # 27 Unit + Supertest API + Component tests
npm run dev
```
