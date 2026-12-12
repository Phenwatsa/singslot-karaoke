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


## Session 4 — `[Final - Issue 3]` F-14 CORS Hardening (`TD-01`) & Final UI Polish (`fix/sprint3-cors-hardening-polish`, Issue #60)
* **Date:** 2026-12-06 – 2026-12-10
* **Prompt Intent:** Resolve `DEF-SS-04 (4B)` / `TD-01` by replacing permissive wildcard `app.use(cors())` with an environment-driven `CORS_ORIGIN` / `CORS_ORIGINS` allowlist (`AC-14-POLISH`, `TEST-14-POLISH`), document `CORS_ORIGIN` across `.env.example` / `server/.env.example` / `docker-compose.yml` / `README.md`, and resolve 7 UI polish defects reported via screenshots (`GlassCard` `space-y-*` layout bug, stale `v1.0.1` badge removal, Register vs. Sign In routing, stale auth modal state reset on close, and password visibility eye toggle).
* **Tools Used:** Antigravity AI (`read_file`, `write_file`, `edit_file`, `run_command`)
* **Concrete Outcome:**
  * Authored failing TDD RED suite `server/tests/sprint3-cors-polish.test.ts` (`TEST-14-POLISH`, extended to 6 test cases covering allowed origin exact match, disallowed `403 CORS_ORIGIN_NOT_ALLOWED`, preflight `OPTIONS` rejection, wildcard `*` refusal, no-Origin probe support, explicit same-origin `Host` + `X-Forwarded-Proto` matching, and config documentation).
  * Implemented `server/src/config/cors.ts` (`getAllowedCorsOrigins`, `corsOptionsDelegate` with `http://localhost:3000` default and `isSameOriginRequest` check) and replaced `app.use(cors())` in `server/src/app.ts`; documented `CORS_ORIGIN` in `.env.example`, `server/.env.example`, `docker-compose.yml`, and `README.md`.
  * Fixed `client/src/components/layout/GlassCard.tsx` to forward `space-[xy]-*` classes to the inner `relative z-10` content container (fixing cramped spacing and divider overlap across Staff Search, Maintenance Blocks, Walk-in, and My Bookings cards).
  * Removed legacy `v1.0.1 - Cloud Verified` badge from `AppLayout.tsx` navbar/footer, wired `Register` vs `Sign In` routes to `initialMode` in `App.tsx` / `LoginModal.tsx`, reset modal form fields & mode whenever `LoginModal` opens/closes, and added an accessible password visibility (`Eye`/`EyeOff`) toggle.
  * Archived manual UI verification screenshots in `docs/screenshots/sprint-3/` and verified `tsc` server build, `tsc -b && vite build` client build, `12/12` client tests, and `136/136` server tests (`16/16` suites, `TEST-14-POLISH` `6/6`) passing under `--runInBand` (`148/148` total; CI & Docker Build Run #97 / `48366140650`).


## Session 5 — `[Final - Issue 4]` Final Integrated Release (`v0.3.0-final`) & GCP Cloud Run Deployment (Issue #61, PR #66)
* **Date:** 2026-12-11
* **Prompt Intent:** Promote integrated `sprint-1-staging` (`94f55ad`) to `main` via Release PR #66 (`32b75c0`, tag `v0.3.0-final`), verify automated GitHub Actions CD rollout (`Deploy demo #8`) to GCP Cloud Run + Cloud SQL PostgreSQL 16, and verify live production endpoints and post-deployment smoke tests.
* **Tools Used:** Human-executed GitHub Release PR & GitHub Actions CD (`deploy.yml`); Antigravity AI assisted with pre-release checklists and post-deploy verification commands.
* **Concrete Outcome:**
  * Merged Release PR #66 into `main` (`32b75c0`) and tagged `v0.3.0-final`.
  * Automated CD (`Deploy demo #8`, `4m 40s`) built immutable image `sha256:61422f660ad25d54afafce9dd347b628dd8dcc7bfbd1bbed26258ac714ace1a4`, ran `singslot-migrate`, deployed Cloud Run revision **`singslot-00010-229`** (`https://singslot-4o7kwmd5ma-as.a.run.app`), and passed all smoke tests.


## Session 6 — `[Final - Issue 5]` Final Documentation Sync, Live GCP Evidence, Independent UAT (`20/20`), Demo Video & Final PDF Assembly (`docs/final-delivery-package`, Issue #62, PR #67)
* **Date:** 2026-12-11 – 2026-12-12
* **Prompt Intent:** Synchronize core engineering specifications (`srs.md`, `features.md`, `system-sds.md`, `traceability.md`, `README.md`) to `v1.5.0` / `v0.3.0-final` (`32b75c0`), archive live GCP UI & sanitized API evidence (`Figures A.1`–`A.13` and `Figure D.1`), compile Final Delivery Parts A–E, record Independent UAT Re-test (`20/20 PASS — ACCEPTED` by `@Pilaiwan3492`), generate video cover/outro slides, assemble the self-contained Final PDF in Google Docs, and log PR #66–#67 peer reviews.
* **Tools Used:** Antigravity AI (`read_file`, `write_file`, `edit_file`, `run_command`, `image-generator` subagent, `gdocs` CLI)
* **Concrete Outcome:**
  * Updated `docs/system-specifications/{srs,features,system-sds,traceability}.md` (`v1.5.0`) and `README.md` with zero real secrets.
  * Archived 14 live GCP screenshots (`01`–`14`) in `docs/screenshots/final-release/` covering all 14 features (`F-01`–`F-14`), live `200`/`401`/`403`/`400` API checks, and `Deploy demo #8` (`singslot-00010-229`).
  * Authored `docs/final-delivery/{part-a-working-product,part-b-process-evidence,part-c-traceability,part-d-qa-dod,part-e-video-script,uat-retest-v0.3.0-final}.md` with 20 unique UAT IDs (`UAT-01`–`UAT-07g`), chronological cross-revision durability chain, and `6/6` Product DoD `MET`.
  * Recorded Unlisted YouTube demo video (`https://www.youtube.com/watch?v=Ewls1hVrtZ0`, `03:56`), synchronized Google Doc tab `final_sec131_singslot` for LEB2 PDF export (`final_sec131_singslot.pdf`), and recorded peer review approval in `docs/sprints/sprint-3/reviewer.md`.

---

## Reflection — Sprint 3 & Final Project Delivery

### 1. What Worked Well with AI Assistance
- **Spec-First & Contract-Driven Velocity:** Having complete pre-implementation contracts (`docs/sprints/sprint-3/contracts.md`, `srs.md`, `system-sds.md`) and `AGENTS.md` working rules kept AI-generated backend controllers, React panels (`<AppLayout>` / `<GlassCard>`), and Jest/Supertest suites tightly scoped without unrequested features.
- **Strict TDD RED → GREEN Discipline:** Scaffolding failing Supertest suites first (`TEST-12`, `TEST-13`, `TEST-14`, `TEST-14-POLISH`) verified every business rule and RBAC/CORS boundary before implementation, yielding `148/148` passing tests (`0` skipped) under `--runInBand` (MacBook M1 8GB RAM safe).
- **Traceability & Audit Consistency:** AI accelerated cross-checking every `FR-01`–`FR-14`, `BR-01`–`BR-12`, and `NFR-01`–`NFR-05` ID across specs, test files, live GCP checks, and the final self-contained PDF.

### 2. Where Human Engineering & Peer Review Were Essential
- **Catching Contract Scope Drift:** During PR #63 (`F-12`), human peer review (`@lephirada`) caught that `PATCH /api/rooms/:id` and the Edit Room UI exposed `type`, exceeding Contract 11 §2.2; this was corrected (`064e8fb`) and locked down with negative tests.
- **Real-World Runtime & Security Edge Cases:** Live manual verification on PR #65 (`F-14`) caught that Vite's dev origin (`http://localhost:3000`) and explicit same-origin `Origin` headers needed to be handled cleanly alongside strict wildcard `*` refusal.
- **Evidence Integrity & No Fabricated Sign-Offs:** Human review on PR #67 ensured strict separation between automated NFR verification (`NFR-03` ACID rollback, `NFR-04` latency) and live GCP verification, unique IDs across all 20 independent UAT items (`UAT-01`–`UAT-07g`), and real external tester sign-off (`@Pilaiwan3492`) rather than developer self-checks.
- **Human-Controlled Git & Production Operations:** Per `AGENTS.md` §2.1, all `git` commits, branch pushes, PR merges, release tagging (`v0.3.0-final`), Cloud Run deployments, live UAT, and video recording remained strictly human-executed and human-verified.
