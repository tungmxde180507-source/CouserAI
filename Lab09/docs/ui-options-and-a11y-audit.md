# Session 6 Rapid UI Exploration, Design System & Accessibility Audit

## 1. Two AI-Generated UI Options Explored (Part A)
- **Prompt given to UI Generator:**
  > "Design the main operations screen for CampusFix, a web app for university students and facility technicians. Users need to: (1) check active classroom issues by room/status, (2) report new faults with Smart AI Triage, (3) monitor SLA compliance and audit history. Show realistic Vietnamese university sample data (`BE-301`, `AL-204`, `GA-108`). Clean academic palette, mobile-first (`375px`+), high contrast."
- **Option A — 3-Column Workflow Kanban (`KanbanBoardView.tsx`):** Best for facility technicians moving tickets from `Open` → `In Progress` → `Resolved`.
- **Option B — Dense Triage Feed + Executive SVG Analytics & Rooms Directory (`AnalyticsAndAuditView.tsx`, `RoomsDirectoryView.tsx`):** Best for students checking room status quickly on mobile and facility leads exporting CSV reports.
- **Team Decision:** Combined both via an accessible `role="tablist"` workspace switcher (`Ticket Feed` | `Kanban Board` | `Classrooms` | `Analytics & Audit`), replacing all mock arrays with live calls to `/api/issues`, `/api/rooms`, and `/api/analytics`.

## 2. Mini Design System (`client/src/styles/tokens.css`)
- Typography tokens: `--text-heading-lg` (`1.25rem`), `--text-heading-md` (`1.05rem`), `--text-body` (`0.875rem`).
- Spacing scale: `--space-1` (`4px`) through `--space-6` (`24px`).
- Semantic color tokens for Light & Dark mode with WCAG AA contrast ratios (`#991b1b` on `#fef2f2` = `7.8:1`, `#065f46` on `#ecfdf5` = `7.5:1`, `#1d4ed8` on `#ffffff` = `6.7:1`).

## 3. Responsive (`375px`) & Top 5 Accessibility Fixes Applied (Part C)
| # | Issue found during audit | Fix applied | Verification |
|---|--------------------------|-------------|--------------|
| 1 | Keyboard users had to `Tab` through 9 header controls before reaching tickets | Added `.skip-link` (`Skip to main content`) jumping directly to `#main-content` | Verified via `Tab` key from address bar |
| 2 | Muted status badge text (`#b45309` on `#fffbeb`) was borderline `4.4:1` contrast | Darkened light-theme badge tokens (`#991b1b`, `#92400e`, `#065f46`) to `≥ 7.1:1` contrast | WCAG AA/AAA compliant |
| 3 | Workspace switcher buttons lacked ARIA tab semantics | Added `role="tablist"` container and `role="tab"` + `aria-selected` on each view tab | Verified in component tests & screen reader tree |
| 4 | Inline SVG category charts had no accessible text alternative | Added `role="img"` and `aria-label="Projector / AV: 1 tickets"` on every `<svg>` bar | Screen-reader accessible |
| 5 | Kanban 3-column grid overflowed horizontally on `375px` iPhone SE viewport | Added `@media (max-width: 900px)` single-column stack and `@media (max-width: 720px)` 2×2 KPI cards | Zero horizontal scroll at `375px` |
