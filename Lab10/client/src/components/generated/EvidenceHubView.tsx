import { useState } from 'react';
import { useI18n } from '../../i18n';
import { ShieldCheckIcon, SparklesIcon } from '../Icons';

interface ProbeResult {
  endpoint: string;
  status: number;
  durationMs: number;
  requestId: string;
  securityHeaders: Record<string, string>;
  body: unknown;
}

const SESSION_EVIDENCE = [
  {
    session: 'S1 · Lab01',
    deliverable: 'Vague vs. Structured Prompt + Hallucination Hunt + M0',
    keyPrompt:
      'Goal/Context/Constraints/Examples/Steps structured prompt capping 5 files, React+TS+localStorage, plain CSS, no extra columns.',
    caughtAndFixed:
      'Caught stored XSS (innerHTML) & malformed-JSON server crash in vague app; caught @deprecated React FormEvent hallucination in structured app.',
    proofPath: 'Lab01/lab01-notes.md · Lab01/evidence/session01-evidence.md',
  },
  {
    session: 'S2 · Lab02',
    deliverable: 'M1 – PRD v1, CLAUDE.md (<150 lines) & Full-Stack Issue CRUD',
    keyPrompt:
      'Act as Senior PM interviewing team (1 question at a time) -> cut 11 ideas down to 5 Must stories with Given/When/Then criteria.',
    caughtAndFixed:
      'Added malformed JSON 400 middleware in app.ts and zero-config prisma-cli.mjs fallback when .env is absent.',
    proofPath: 'Lab02/docs/PRD.md · Lab02/CLAUDE.md · Lab02/evidence/session02-evidence.md',
  },
  {
    session: 'S3 · Lab03',
    deliverable: 'Plan -> Build -> Verify (US-02 Auth/RBAC & US-03 Filter/Workflow)',
    keyPrompt:
      'Plan Mode first: Node native crypto.scryptSync + HMAC-SHA256 bearer tokens; server-side owner-only edit/delete.',
    caughtAndFixed:
      'Rejected "===" token signature check -> replaced with crypto.timingSafeEqual(); enforced assertCanModifyIssue on BOTH PUT and DELETE.',
    proofPath: 'Lab03/docs/notes/us-02.md · Lab03/logs/mai-xuan-tung.md',
  },
  {
    session: 'S4 · Lab04',
    deliverable: 'Test-First US-04 Comments, Vitest + Supertest + Playwright E2E + CI',
    keyPrompt:
      'Write 6 failing tests in comments.api.test.ts FIRST (commit 000702e), then implement US-04 without modifying test files (commit 8bf7ad5).',
    caughtAndFixed:
      'Weak-Test Hunt: replaced expect(res.status).toBeDefined() with 403 cross-user delete check + SQLite persistence check + 204 owner delete + 404.',
    proofPath: 'Lab04/server/tests/comments.api.test.ts · Lab04/docs/notes/us-04-tdd-and-weak-test.md',
  },
  {
    session: 'S5 · Lab05',
    deliverable: 'Slash Commands, Read-Only Subagent, Custom MCP & US-05 Smart Triage',
    keyPrompt:
      '/test-and-fix, /new-endpoint, read-only code-reviewer subagent (Read,Grep,Glob,Bash), Playwright MCP + custom campus-facility-weather MCP.',
    caughtAndFixed:
      'code-reviewer subagent caught STUDENT passing assigneeId on PUT /api/issues/:id -> added explicit STAFF role check (403).',
    proofPath: 'Lab05/.claude/ · Lab05/mcp-campus/campus-mcp-server.mjs · Lab05/docs/automations.md',
  },
  {
    session: 'S6 · Lab06',
    deliverable: 'M2 MVP – Multi-View UI (Kanban, Rooms, SVG Analytics), Tokens & A11y',
    keyPrompt:
      'Integrate KanbanBoardView, RoomsDirectoryView & AnalyticsAndAuditView with real APIs, tokens.css, 375px responsive & ARIA tablist.',
    caughtAndFixed:
      'Fixed 5 accessibility gaps (.skip-link, >=7.1:1 badge contrast, ARIA tab roles, SVG aria-labels) + sanitized CSV formula injection.',
    proofPath: 'Lab06/docs/ui-options-and-a11y-audit.md · Lab06/docs/mvp-feedback-issues.md',
  },
  {
    session: 'S7 · Lab07',
    deliverable: 'SAST Scan, OWASP Triage, 4 Security Fixes & Prompt-Injection Defense',
    keyPrompt:
      'Security review focusing on privilege escalation, brute-force login, security headers, XSS/SQLi, and 500 error leaks.',
    caughtAndFixed:
      'Fixed 4 vulnerabilities (STAFF invite-code guard, 429 login rate limiter, CSP/nosniff/DENY headers, 500 message redaction); rejected $queryRaw SELECT 1 false positive.',
    proofPath: 'Lab07/docs/security-report.md · Lab07/server/tests/security.api.test.ts',
  },
  {
    session: 'S8 · Lab08',
    deliverable: 'Empirical Human vs. AI Review Study + 5-Bug Hunt App Fixed',
    keyPrompt:
      'Reproduce -> Isolate -> Hypothesise -> Fix -> Regression Test across all 5 seeded bugs in bug-hunt/.',
    caughtAndFixed:
      'Proved shallow spread {...DEFAULT_TASK} still leaks shared tags array in Bug #5; allocated fresh tags array per task (8/8 tests green).',
    proofPath: 'Lab08/docs/review-comparison.md · Lab08/docs/bug-hunt.md · Lab08/bug-hunt/',
  },
  {
    session: 'S9 · Lab09',
    deliverable: 'M3 RC – PostgreSQL/Render/Vercel Blueprints, /health, JSON Logs, Postmortem',
    keyPrompt:
      'Fail-fast validateEnv(), GET /health DB probe, X-Request-Id structured JSON logs, Runbook, and blameless SEV1 Incident Drill Postmortem.',
    caughtAndFixed:
      'Redacted Authorization headers & request bodies from structured JSON logs; isolated DB hostname fault in 6 min using /health 503 signal.',
    proofPath: 'Lab09/docs/runbook.md · Lab09/docs/postmortem-drill.md',
  },
  {
    session: 'S10 · Lab10',
    deliverable: 'M4 v1.0 Release – Final Report, Live Evidence Hub, Screenshots & Q&A Defense',
    keyPrompt:
      'Consolidate full v1.0 release with interactive live telemetry proof, Playwright visual evidence, and line-by-line code ownership guide.',
    caughtAndFixed:
      'End-to-end verification across 38 unit/API/security/ops/component tests + 2 Playwright Chromium E2E flows + SAST scan 0 findings.',
    proofPath: 'Lab10/docs/final-report.md · Lab10/logs/mai-xuan-tung.md · CHUNG_MINH_BAI_LAM.md',
  },
];

const ORAL_QA_DEFENSE = [
  {
    q: '1. "Walk us through what happens line-by-line when a user clicks Submit Issue."',
    a: 'IssueFormModal validates non-empty trimmed title/room/description -> calls issuesApi.create() in client/src/api/client.ts attaching Bearer token from localStorage -> Express POST /api/issues runs requireAuth (verifies HMAC-SHA256 signature via crypto.timingSafeEqual in server/src/lib/auth.ts) -> createIssueSchema.safeParse() validates with zod -> issue-service.ts createIssue() uppercases room code, computes SLA (4h/24h/72h), writes Issue + AuditLog in Prisma SQLite/PostgreSQL, and returns HTTP 201.',
  },
  {
    q: '2. "Why is ownership checked on the server and not only by hiding Edit/Delete buttons in React?"',
    a: 'Any user can bypass React UI with curl, DevTools, or Postman and send DELETE /api/issues/1 directly. Therefore assertCanModifyIssue() in server/src/services/issue-service.ts checks (actor.role === "STAFF" || issue.reporterId === actor.id) on the server and throws ServiceError(403), verified by automated Supertest cases.',
  },
  {
    q: '3. "What did the coding agent get wrong, and how did you catch and fix it?"',
    a: '(1) Used deprecated FormEvent in React 19 (caught via @types/react inspection). (2) Used "===" on HMAC signatures & missed DELETE ownership check in US-02 draft (caught via diff review). (3) Suggested shallow {...DEFAULT_TASK} on Bug Hunt #5 which still leaked shared tags[] array (caught via failing regression test). (4) False-positive SQLi warning on static prisma.$queryRaw`SELECT 1` (triaged & documented).',
  },
  {
    q: '4. "How do you prove tests were written test-first (TDD) and aren’t weak?"',
    a: 'Git commit 000702e ("test: US-04 acceptance tests (failing)") precedes commit 8bf7ad5 ("feat(US-04)...") with zero diff lines in comments.api.test.ts during implementation. In our Weak-Test Hunt, we replaced expect(res.status).toBeDefined() with a 4-step check: 403 on cross-student delete -> GET 200 confirming DB row intact -> 204 on owner delete -> GET 404.',
  },
  {
    q: '5. "If /api/issues suddenly returns 500 in production, what do you check first?"',
    a: 'Step 1: Hit GET /health. If /health is 503 {"db":"unreachable"}, inspect DATABASE_URL / Neon DB status. Step 2: Filter structured JSON stdout logs by "level":50 and correlate via the X-Request-Id header returned to the client. Step 3: Check recent deploys/env changes and roll back immediately on Render if caused by a recent release.',
  },
];

export function EvidenceHubView() {
  const { lang } = useI18n();
  const isVi = lang === 'vi';
  const [probe, setProbe] = useState<ProbeResult | null>(null);
  const [probing, setProbing] = useState(false);

  async function runLiveProbe(
    label: string,
    path: string,
    init?: RequestInit,
  ) {
    setProbing(true);
    const t0 = performance.now();
    try {
      const res = await fetch(path, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers || {}),
        },
      });
      const durationMs = Math.round(performance.now() - t0);
      const body = await res.json().catch(() => ({}));
      setProbe({
        endpoint: `${label} (${path})`,
        status: res.status,
        durationMs,
        requestId: res.headers.get('x-request-id') || 'n/a',
        securityHeaders: {
          'x-content-type-options': res.headers.get('x-content-type-options') || 'n/a',
          'x-frame-options': res.headers.get('x-frame-options') || 'n/a',
          'content-security-policy': res.headers.get('content-security-policy') || 'n/a',
        },
        body,
      });
    } finally {
      setProbing(false);
    }
  }

  return (
    <div className="analytics-layout" role="region" aria-label="Proof of work and teacher verification hub">
      <section className="issue-card">
        <div className="issue-header">
          <div className="issue-title-group">
            <ShieldCheckIcon />
            <h2 className="issue-title">
              {isVi
                ? 'Trung tâm Chứng minh Bài làm & Kiểm chứng Trực tiếp — Mai Xuân Tùng (DE180507)'
                : 'Proof of Work & Live Verification Center — Mai Xuân Tùng (DE180507)'}
            </h2>
          </div>
          <span className="badge badge-RESOLVED">
            {isVi ? 'Bản phát hành v2.0 · Đủ 10/10 Sessions' : 'Release v2.0 · Sessions 1–10 Complete'}
          </span>
        </div>
        <p className="issue-desc">
          {isVi ? (
            <>
              Bảng điều khiển kiểm chứng tương tác trực tiếp: gọi API thật xuống Backend, kiểm tra
              Security Headers, mã truy vết <code>X-Request-Id</code>, lịch sử Prompt & sửa lỗi AI qua
              10 Session và cẩm nang trả lời vấn đáp Demo Day.
            </>
          ) : (
            <>
              Interactive verification dashboard demonstrating live backend execution, security headers,{' '}
              <code>X-Request-Id</code> structured telemetry, prompt engineering history, agent
              corrections, and Demo Day oral Q&A defense readiness.
            </>
          )}
        </p>

        <div className="issue-actions" style={{ marginTop: 6 }}>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={probing}
            onClick={() => void runLiveProbe('GET', '/health')}
          >
            Run Live GET /health Probe
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={probing}
            onClick={() =>
              void runLiveProbe('POST', '/api/triage/suggest', {
                method: 'POST',
                body: JSON.stringify({
                  title: 'Máy lạnh phòng BE-301 rò nước',
                  description: 'Điều hòa chảy nước xuống bàn đầu gần bục giảng',
                  room: 'BE-301',
                }),
              })
            }
          >
            <SparklesIcon />
            Test Live Vietnamese AI Triage
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={probing}
            onClick={() => void runLiveProbe('GET', '/api/analytics')}
          >
            Fetch Live DB Analytics & Audit Trail
          </button>
        </div>

        {probe && (
          <div
            className="terminal-box"
            role="status"
            aria-label="Live probe result"
          >
            <div style={{ marginBottom: 6, fontWeight: 700, color: '#6ee7b7' }}>
              [{probe.status}] {probe.endpoint} · {probe.durationMs}ms · X-Request-Id:{' '}
              {probe.requestId}
            </div>
            <div style={{ color: '#94a3b8', marginBottom: 8 }}>
              Security Headers: nosniff={probe.securityHeaders['x-content-type-options']} | frame=
              {probe.securityHeaders['x-frame-options']}
            </div>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              {JSON.stringify(probe.body, null, 2)}
            </pre>
          </div>
        )}
      </section>

      <section className="issue-card">
        <h2 className="issue-title">
          10-Session Prompt Engineering, Agent Corrections & Evidence Map
        </h2>
        <div className="comment-list" style={{ margin: 0 }}>
          {SESSION_EVIDENCE.map((item) => (
            <div key={item.session} className="comment-item">
              <div className="comment-meta">
                <strong>
                  {item.session} — {item.deliverable}
                </strong>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{item.proofPath}</span>
              </div>
              <div style={{ fontSize: '0.83rem', marginBottom: 4 }}>
                <strong>Prompt Strategy:</strong> {item.keyPrompt}
              </div>
              <div style={{ fontSize: '0.83rem', color: 'var(--accent-primary)' }}>
                <strong>Human Audit / Fix Applied:</strong> {item.caughtAndFixed}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="issue-card">
        <h2 className="issue-title">
          Individual Oral Q&A Defense Walkthrough (Code Ownership Proof)
        </h2>
        <div className="comment-list" style={{ margin: 0 }}>
          {ORAL_QA_DEFENSE.map((item) => (
            <div key={item.q} className="comment-item">
              <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: 4 }}>
                {item.q}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {item.a}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
