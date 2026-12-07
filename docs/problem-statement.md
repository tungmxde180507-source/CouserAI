# Problem Statement – Team CampusFix

> Session 1 Deliverable (M0 – Team Kick-off). One page maximum.

## Team
| Name | Student ID | Starting role |
|------|-----------|---------------|
| Nguyễn Minh Khoa | DE180412 | Product/Spec owner |
| Mai Xuân Tùng | DE180507 | Tech lead |
| Trần Thảo Lan | DE180589 | QA/Test lead |
| Lê Quốc Bảo | DE180621 | Security & DevOps lead |
| Phạm Gia Huy | DE180645 | Reviewer (5th member) |

## 1. Who is the user?
University students, lecturers, and facility technicians working daily in lecture halls and computer labs (buildings Alpha, Beta, and Gamma — ~120 classrooms).

## 2. What is their pain?
When classroom equipment breaks (air conditioners leaking, projectors losing HDMI signal, broken power outlets, or dead Wi-Fi access points), students and lecturers currently report issues via scattered Zalo groups, emails, or paper logs at the guard desk.
- **Evidence (from interviewing 6 students and 2 lab technicians):**
  - The same broken projector in room `BE-302` was reported 4 times in one morning across two chat groups, while broken outlets in `AL-204` went unreported for 2 weeks because students assumed someone else had reported them.
  - Reporters get zero status feedback (`Open` vs `In Progress` vs `Resolved`), causing lecturers to arrive at rooms unprepared.

## 3. Proposed solution
**CampusFix** is a responsive web application where students and lecturers can search active room issues in seconds, submit structured facility tickets (room code, category, priority, description), and track live resolution updates and technician comments from `OPEN` to `RESOLVED` without duplicate reports.

## 4. Why now / why us?
- Every member of our team uses campus labs 5 days a week and experiences broken facility handoffs firsthand.
- The scope fits a disciplined 9-week human-agent engineering workflow (2+ related entities, RBAC ownership rules, real-time filtering, automated unit/API/E2E testing, and cloud deployment) and can scale directly into an **EXE101** campus operations venture.

## 5. First guess at the main user flow
1. **Browse / Filter:** Open CampusFix and filter issues by room (`BE-301`), category (`PROJECTOR`, `HVAC`), or status (`OPEN`) to check if an issue is already logged.
2. **Sign Up / Sign In:** Authenticate with university email to report or comment.
3. **Report Issue:** Submit a validated ticket with title, room code, category, priority, and description.
4. **Collaborate & Track:** Technicians or peers post progress comments on the issue thread and transition status (`OPEN` → `IN_PROGRESS` → `RESOLVED`).
5. **Manage Own Reports:** Reporters update details or delete mistaken tickets they own (enforced server-side).

## 6. Risks and open questions
- **Duplicate tickets:** How do we make room search fast enough (< 1 s) that students check existing tickets before posting? → Add instant room/keyword filter on the main board.
- **Spam or unauthorized edits:** What stops a user from deleting someone else's ticket? → Enforce strict server-side ownership checks (`403 Forbidden`) and role-based permissions (`STUDENT` vs `STAFF`).
- **Scope creep:** Avoid building floor-plan CAD maps, push notifications, or mobile native apps during the 9-week course.
