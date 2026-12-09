# PRD – CampusFix (v1)

> Product Requirements Document written for **humans and coding agents**.
> Project: **CampusFix** — University Campus Facility Issue Tracker.

## 1. Goal
CampusFix lets university students, lecturers, and facility technicians report, search, and track classroom equipment issues (air conditioning, projectors, electrical outlets, Wi-Fi, furniture) in one transparent board, eliminating duplicate chat reports and untracked repairs.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Guest | Not signed in | View and filter public facility issues, open issue details, read resolution comments |
| Student / Lecturer (`STUDENT`) | Signed-in campus member | Report new issues, post comments, edit or delete **only their own** issues and comments |
| Facility Staff (`STAFF`) | Signed-in technician | All member actions + update status (`OPEN` → `IN_PROGRESS` → `RESOLVED`) on any issue |

## 3. User stories & acceptance criteria
MoSCoW priority: **M**ust (5 stories) / **S**hould / **C**ould / **W**on't.

### US-01 (Must) – Report and manage facility issues (CRUD)
**As a** campus member, **I want** to create, view, edit, and delete facility issue tickets with room and category details, **so that** broken classroom equipment is logged accurately.

Acceptance criteria:
- **Given** I open the Report Issue form, **when** I submit an empty title or room code shorter than 2 characters, **then** the API returns HTTP `400` with `{ "error": "..." }`, the UI displays the validation message, and nothing is saved to SQLite.
- **Given** valid inputs (`title`, `room`, `category`, `priority`, `description`), **when** I submit the form, **then** `POST /api/issues` returns HTTP `201` with the created issue, and it appears immediately in the issue list.
- **Given** an existing issue I created, **when** I update its title/priority or click Delete and confirm, **then** `PUT /api/issues/:id` updates the record (HTTP `200`) or `DELETE /api/issues/:id` removes it from both UI and database (HTTP `204`).

### US-02 (Must) – Authentication and owner-only permissions
**As a** registered student or technician, **I want** to sign up and sign in so my reports are tied to my account, **so that** no other student can alter or delete my tickets.

Acceptance criteria:
- **Given** a new university email and a password of at least 6 characters, **when** I submit Sign Up, **then** `POST /api/auth/register` hashes the password (never storing plaintext), returns HTTP `201` with `{ user, token }`, and signs me in.
- **Given** I am **not** signed in, **when** I send `POST /api/issues`, `PUT /api/issues/:id`, or `DELETE /api/issues/:id`, **then** the server returns HTTP `401` with `{ "error": "Authentication required" }`.
- **Given** User A owns Issue `#1` and I am signed in as User B (`STUDENT`), **when** I send `PUT /api/issues/1` or `DELETE /api/issues/1`, **then** the server returns HTTP `403` with `{ "error": "Forbidden: you can only modify your own issues" }` and Issue `#1` remains unchanged in the database.

### US-03 (Must) – Instant room search, filtering, and status workflow
**As a** student arriving at a classroom or a technician triaging repairs, **I want** to filter issues by keyword, room, category, and status and track status transitions, **so that** I can avoid duplicate tickets and focus on unresolved rooms.

Acceptance criteria:
- **Given** 20 issues across rooms `BE-301` and `AL-204`, **when** I search `be-301` (case-insensitive) or select status `OPEN` and category `PROJECTOR`, **then** `GET /api/issues?q=be-301&status=OPEN&category=PROJECTOR` returns only matching issues in `< 500 ms` on localhost.
- **Given** an issue has status `OPEN`, **when** the owner or a `STAFF` user updates its status to `IN_PROGRESS` or `RESOLVED`, **then** the status badge and summary metrics (`Open`, `In Progress`, `Resolved`) update immediately and persist after page reload.
- **Given** an invalid status value such as `ARCHIVED`, **when** sent to `PUT /api/issues/:id` or `GET /api/issues?status=ARCHIVED`, **then** the server returns HTTP `400` with `{ "error": "..." }`.

### US-04 (Must) – Issue comments and technician progress notes
**As a** reporter or facility technician, **I want** to add, edit, and delete comments on an issue thread, **so that** everyone can see repair ETA and troubleshooting updates.

Acceptance criteria:
- **Given** an existing Issue `#1` and a signed-in user, **when** I submit a non-empty comment (1–500 chars) to `POST /api/issues/1/comments`, **then** the server returns HTTP `201` with author details and timestamp, and the comment appears inside the Issue Detail drawer.
- **Given** I submit an empty or whitespace-only comment, **when** `POST /api/issues/1/comments` is called, **then** the server returns HTTP `400` with `{ "error": "Comment content is required" }`.
- **Given** User A wrote Comment `#5`, **when** User B (`STUDENT`) calls `DELETE /api/comments/5` or `PUT /api/comments/5`, **then** the server returns HTTP `403` and the comment is not modified.

### US-05 (Must) – AI smart duplicate check & triage summary (Session 5–6)
**As a** student typing a new ticket, **I want** an automated duplicate check and suggested category/priority from my description, **so that** tickets are consistent and non-duplicated.

Acceptance criteria:
- **Given** an existing `OPEN` ticket in room `BE-301` about a projector, **when** I enter room `BE-301` and description mentioning HDMI/screen, **then** the UI surfaces existing open tickets for `BE-301` before submission.
- **Given** the external LLM API key is missing or rate-limited, **when** triage suggestion runs, **then** the app degrades gracefully without blocking manual ticket creation.

### Secondary Backlog (Should / Could / Won't)
- **US-06 (Should):** CSV export of resolved issues for monthly facility reporting.
- **US-07 (Could):** Upvote ("I also see this issue") counter on open classroom tickets.
- **US-08 (Won't in this course):** Native iOS/Android mobile apps, 2D/3D CAD floor-plan editor, email/SMS gateways, or real-time WebSocket chat.

## 4. Data model (first version)
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| `User` | `id`, `email` (unique), `name`, `passwordHash`, `role` (`STUDENT` \| `STAFF`), `createdAt` | `1–n` `Issue`, `1–n` `Comment` |
| `Issue` | `id`, `title`, `description`, `room`, `category`, `priority`, `status`, `reporterId`, `createdAt`, `updatedAt` | `n–1` `User`, `1–n` `Comment` (cascade delete) |
| `Comment` | `id`, `content`, `issueId`, `authorId`, `createdAt`, `updatedAt` | `n–1` `Issue`, `n–1` `User` |

## 5. Main screens / flow
1. **Top Navigation & Auth Bar:** Brand header, Light/Dark theme switch, Sign In / Sign Up modal trigger (or signed-in user badge + role + Sign Out).
2. **Facility Dashboard & Filter Toolbar:** 4 KPI metric cards (`Total`, `Open`, `In Progress`, `Resolved`), search input (`title`/`room`/`description`), category/status filter pills, and `+ Report Issue` button.
3. **Create / Edit Issue Modal:** Validated form (`Title`, `Room Code`, `Category`, `Priority`, `Status`, `Description`) with inline error alerts.
4. **Issue Detail & Comments Drawer:** Full ticket metadata, quick status progression buttons, and chronological comment thread (`Add`, `Edit`, `Delete` own comment).

## 6. Non-functional requirements
- List page renders 50 issues in `< 1 s` on localhost; API list queries respond in `< 300 ms` on local SQLite.
- Passwords hashed with salted `scrypt`; ownership checks enforced server-side on every mutating endpoint (`PUT`, `DELETE`).
- Responsive layout works cleanly from `375 px` mobile viewport up to `1440 px` desktop; WCAG AA contrast in both Light and Dark themes.
- Strict native inline SVG icons only — zero third-party icon packages.

## 7. Out of scope
- OAuth / SSO integration with university Google accounts.
- Image/video file uploads or cloud blob storage before MVP.
- Push notifications, Zalo bots, or email digests.
- Multi-campus tenant isolation.

## 8. Constraints
- Monorepo with npm workspaces (`client` + `server`), TypeScript strict mode.
- Express + Prisma ORM (SQLite locally for Sessions 2–8, PostgreSQL on free tier in Session 9) + `zod` validation.
- Automated testing with Vitest, Supertest, and Playwright running in GitHub Actions CI.

## 9. Open questions
- Should resolved tickets auto-lock comments after 14 days, or remain open for recurring faults? *(Decision for v1: keep open so recurring faults in the same room can be noted.)*
