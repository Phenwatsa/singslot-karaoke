# Sprint 3 AI Usage Log & Reflection
## Project: SingSlot — Karaoke Room Reservation & Management System
**Course:** CPE 334 Introduction to Software Engineering in the Age of AI Agents  

---

## Session 1 — `[D2 - Issue 3]` F-11 Self-Registration, Traceability & Release Readiness (`feat/sprint3-and-d2-release`)
* **Date:** 2026-11-27
* **Prompt Intent:** Implement `F-11` Customer Self-Registration (`POST /api/auth/register`, Login/Register UI toggle, `TEST-12`), update `srs.md`, `features.md`, and `traceability.md` preserving all Lab 7 + Sprint 2 updates, and author `docs/sprints/sprint-3/remaining-work.md` for the 13 Dec completion plan.
* **Tools Used:** Antigravity AI (`read_file`, `edit_file`, `write_file`, `run_command`)
* **Concrete Outcome:**
  * Implemented `register` controller (`server/src/controllers/auth.controller.ts`) and route (`server/src/routes/auth.routes.ts`) enforcing `bcrypt` (10 rounds), `409 EMAIL_ALREADY_EXISTS`, and hardcoded `Role.CUSTOMER`.
  * Added Sign In / Register mode toggle in `client/src/components/auth/LoginModal.tsx`.
  * Added `server/tests/sprint3-register.test.ts` (`TEST-12`, 4 test cases).
  * Updated `srs.md`, `features.md`, `traceability.md` (`v1.4.0`), and created `docs/sprints/sprint-3/remaining-work.md`.


## Session 2 — `[Final - Issue 1]` F-12 Room Management CRUD (`feat/sprint3-room-crud`, Issue #58)
* **Date:** 2026-12-03 – 2026-12-04
* **Prompt Intent:** Break down remaining Final Project Delivery work into balanced 50/50 GitHub Issues (`#58`–`#62`) and implement `F-12` Room Management CRUD (`FR-13`, `BR-08`, `BR-12`, `AC-13`, `TEST-13`) strictly following Contract 11 (`docs/sprints/sprint-3/contracts.md` §2.2) with TDD RED → GREEN evidence.
* **Tools Used:** Antigravity AI (`read_file`, `write_file`, `edit_file`, `run_command`)
* **Concrete Outcome:**
  * Authored failing TDD RED test suite `server/tests/sprint3-rooms.test.ts` (`TEST-13`, 4 test cases covering `401`/`403` RBAC, `POST`/`PATCH`/`DELETE /api/rooms`, duplicate `409 ROOM_ALREADY_EXISTS`, `400 INVALID_INPUT`, `404 NOT_FOUND`, soft-deactivation `isActive = false`, historical booking preservation, availability exclusion, and `?includeInactive=true` for Staff).
  * Implemented `createRoom`, `updateRoom`, `deactivateRoom`, and Staff-guarded `?includeInactive=true` in `server/src/controllers/room.controller.ts` and wired `verifyToken, requireStaff` routes in `server/src/routes/room.routes.ts`.
  * Built `client/src/components/staff/StaffRoomManagementPanel.tsx` inside `<GlassCard>` with room fleet table, Create/Edit modal, and Soft-Deactivate/Re-activate controls; wired into `StaffMasterScheduleView.tsx` and synced catalog refresh in `App.tsx`.
  * Verified `tsc` server build, `tsc -b && vite build` client build, `12/12` client tests, and `126/126` server tests (`14/14` suites) passing under `--runInBand`.


## Session 3 — `[Final - Issue 2]` F-13 Occupancy & Summary Reports (`feat/sprint3-occupancy-reports`, Issue #59)
* **Date:** 2026-12-04
* **Prompt Intent:** Implement `F-13` Occupancy & Summary Reports (`FR-14`, `BR-08`, `BR-12`, `NFR-02`, `AC-14`, `TEST-14`) strictly following Contract 12 (`docs/sprints/sprint-3/contracts.md` §2.3 & §4) with TDD RED → GREEN verification, Staff Analytics UI inside `<AppLayout>`/`<GlassCard>`, and zero regressions.
* **Tools Used:** Antigravity AI (`read_file`, `write_file`, `edit_file`, `run_command`)
* **Concrete Outcome:**
  * Authored failing TDD RED test suite `server/tests/sprint3-reports.test.ts` (`TEST-14`, 4 test cases: `401`/`403` RBAC, `400 INVALID_INPUT` for missing/malformed/non-calendar/inverted date ranges, exact numeric fixture assertions excluding `CANCELLED` bookings, and zeroed empty-range handling). Observed 4/4 RED failures (`404`) before implementation.
  * Implemented `getSummaryReport` in `server/src/controllers/report.controller.ts` and wired `GET /api/reports/summary` (`verifyToken`, `requireStaff`) in `server/src/routes/report.routes.ts` and `server/src/app.ts`.
  * Built `client/src/components/staff/StaffAnalyticsPanel.tsx` inside `<GlassCard>` with date-range inputs, KPI summary cards, channel breakdown (`ONLINE` vs `WALK_IN`), peak-hour distribution (`0..13`), and per-room occupancy table; integrated as the `Analytics & Reports` tab in `client/src/components/staff/StaffMasterScheduleView.tsx`.
  * Verified `tsc` server build, `tsc -b && vite build` client build, and `130/130` server tests (`15/15` suites) passing under `--runInBand`.


## Session 3 — `[Final - Issue 3]` F-14 CORS Hardening (`TD-01`) & Final UI Polish (`fix/sprint3-cors-hardening-polish`, Issue #60)
* **Date:** 2026-12-06 – 2026-12-10
* **Prompt Intent:** Resolve `DEF-SS-04 (4B)` / `TD-01` by replacing permissive wildcard `app.use(cors())` with an environment-driven `CORS_ORIGIN` / `CORS_ORIGINS` allowlist (`AC-14-POLISH`, `TEST-14-POLISH`), document `CORS_ORIGIN` across `.env.example` / `server/.env.example` / `docker-compose.yml` / `README.md`, and resolve 7 UI polish defects reported via screenshots (`GlassCard` `space-y-*` layout bug, stale `v1.0.1` badge removal, Register vs. Sign In routing, stale auth modal state reset on close, and password visibility eye toggle).
* **Tools Used:** Antigravity AI (`read_file`, `write_file`, `edit_file`, `run_command`)
* **Concrete Outcome:**
  * Authored failing TDD RED suite `server/tests/sprint3-cors-polish.test.ts` (`TEST-14-POLISH`, extended to 6 test cases covering allowed origin exact match, disallowed `403 CORS_ORIGIN_NOT_ALLOWED`, preflight `OPTIONS` rejection, wildcard `*` refusal, no-Origin probe support, explicit same-origin `Host` + `X-Forwarded-Proto` matching, and config documentation).
  * Implemented `server/src/config/cors.ts` (`getAllowedCorsOrigins`, `corsOptionsDelegate` with `http://localhost:3000` default and `isSameOriginRequest` check) and replaced `app.use(cors())` in `server/src/app.ts`; documented `CORS_ORIGIN` in `.env.example`, `server/.env.example`, `docker-compose.yml`, and `README.md`.
  * Fixed `client/src/components/layout/GlassCard.tsx` to forward `space-[xy]-*` classes to the inner `relative z-10` content container (fixing cramped spacing and divider overlap across Staff Search, Maintenance Blocks, Walk-in, and My Bookings cards).
  * Removed legacy `v1.0.1 - Cloud Verified` badge from `AppLayout.tsx` navbar/footer, wired `Register` vs `Sign In` routes to `initialMode` in `App.tsx` / `LoginModal.tsx`, reset modal form fields & mode whenever `LoginModal` opens/closes, and added an accessible password visibility (`Eye`/`EyeOff`) toggle.
  * Archived manual UI verification screenshots in `docs/screenshots/sprint-3/` and verified `tsc` server build, `tsc -b && vite build` client build, `12/12` client tests, and `136/136` server tests (`16/16` suites, `TEST-14-POLISH` `6/6`) passing under `--runInBand` (`148/148` total; CI & Docker Build Run #97 / `48366140650`).


## Session 4 — `[Final - Issue 5]` Final Specification Sync, Live GCP Part A Evidence, Part B Process Evidence & Part E Video Script (`docs/final-delivery-package`, Issue #62)
* **Date:** 2026-12-11
* **Prompt Intent:** Synchronize core engineering specifications (`srs.md`, `features.md`, `system-sds.md`, `README.md`) to Final Release `v0.3.0-final` (`main` commit `32b75c0`), collect and archive live GCP Cloud Run UI and sanitized API security/rule-rejection evidence for Final PDF Part A, draft Part B process/team evidence from verified Git history, and prepare the Part E (≤ 4 min) demo video script.
* **Tools Used:** Antigravity AI (`read_file`, `write_file`, `edit_file`, `run_command`)
* **Concrete Outcome:**
  * Updated `docs/system-specifications/srs.md`, `features.md`, `system-sds.md` (`v1.5.0`), and `README.md` to match `v0.3.0-final` (`32b75c0`, `F-01`–`F-14`, `TD-01` CORS allowlist, `148/148` automated tests, and GCP Cloud Run + Cloud SQL architecture).
  * Archived 8 live GCP `v0.3.0-final` screenshots (6 UI flows + 2 sanitized API verification outputs) in `docs/screenshots/final-release/`.
  * Authored `docs/final-delivery/part-a-working-product.md`, `docs/final-delivery/part-b-process-evidence.md`, and `docs/final-delivery/part-e-video-script.md` ready for Final PDF assembly.
