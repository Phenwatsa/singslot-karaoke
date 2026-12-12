# Part B — Engineering Process & Team Evidence (15 Points)

**Project:** SingSlot — Karaoke Room Reservation & Management System  
**Repository:** `https://github.com/Phenwatsa/singslot-karaoke`  
**Team Members:** Penwatsa Saengyenpan (`@Phenwatsa`) & Phirada Lekpaeng (`@lephirada`)  
**Assessed Final Release:** `v0.3.0-final` (`main` commit `32b75c0`, `2026-12-11`)  

---

## B.1 Three-Sprint Engineering Chain Discipline

Across all three sprints and Labs 5–7, SingSlot strictly maintained a **Spec-First, Issue-Bounded, Peer-Reviewed Git Flow**:

1. **Specifications & Contracts Before Code:** Every increment began with reviewed specifications (`srs.md`, `system-sds.md`, `docs/sprints/sprint-{1,2,3}/contracts.md`, and `docs/labs/lab-07/change-impact.md`) merged before feature code.
2. **1 Issue = 1 Bounded Branch:** Each GitHub Issue was executed on a single dedicated branch (`setup/...`, `feat/...`, `fix/...`, `docs/...`) targeting `sprint-1-staging`.
3. **TDD RED $\rightarrow$ GREEN Evidence:** Core business rules, defect fixes, and security controls committed failing automated tests first (RED) before implementation (GREEN), executed serially under `--runInBand` (MacBook M1 8GB RAM Guard).
4. **Equal Reciprocal Peer Review (No Self-Approval):** Every PR into `sprint-1-staging` and `main` was reviewed by the non-authoring partner (`@Phenwatsa` $\leftrightarrow$ `@lephirada`), with substantive review findings resolved pre-merge and archived in sprint/lab `reviewer.md` logs.
5. **Immutable Main Releases & Automated Cloud Run CD:** Only integrated, CI-verified (`CI & Docker Build`) `sprint-1-staging` increments were promoted to `main` via Release PRs and tagged immutably.

---

## B.2 Three-Sprint Release & History Table

| Milestone | Git Tag / Release PR | `main` Commit SHA | Date (UTC) | Scope & Key Engineering Outcomes |
| :--- | :--- | :---: | :---: | :--- |
| **Sprint 1 Baseline** | `v0.1.0-sprint1` (PR #13) | `cc1c3d82` | `2026-11-07` | Golden Online Booking Slice (`F-01`–`F-06`, `FR-01`–`FR-06`, `BR-01`–`BR-08`, `NFR-01`–`NFR-03`). |
| **Lab 5 Cloud Baseline** | PR #31 (`singslot-00004-6mv`) | `aa5f109b` | `2026-11-14` | Unified multi-stage `Dockerfile`, `/api/ready`, GitHub Actions CI/CD, GCP Cloud Run + Cloud SQL. |
| **Lab 6 UAT Accepted** | PR #40 (`singslot-00005-26q`) | `f3eb92d4` | `2026-11-21` | Resolved all 3 partner-reported defects (`DEF-SS-01`–`03`) via TDD; passed Independent UAT (`2026-11-22`). |
| **Lab 7 Maintained Sprint 1** | `v0.1.2-lab7` (PR #51) | `7ddc0a0` | `2026-11-25` | Adaptive changes (`BR-01` Peak 3h cap, `BR-04` 60m cutoff, `BR-11` 6h quota, `BR-12` flat pricing + migration) & Sprint 2–3 contracts (`PR #46`, `PR #49`). |
| **Sprint 2 Complete** | `v0.2.0-sprint2` (PR #53) | `6d0f23c` | `2026-11-26` | Operations increment: `F-07` Walk-in, `F-08` Cancel/Reschedule (`BR-09`), `F-09` RoomBlock (`BR-10`), `F-10` Search/Filter, `NFR-04` (`<200ms`). |
| **Deliverable 2 Candidate** | `v0.3.0-rc1` (PR #57) | `57a40f0` | `2026-11-29` | Sprint 3 `F-11` Customer Self-Registration (`PR #54`) + finalized Lab 7 post-deploy checks & metrics (`PR #56`). |
| **Final Integrated Release** | **`v0.3.0-final` (PR #66)** | **`32b75c0`** | **`2026-12-11`** | Complete Sprint 3: `F-12` Room CRUD (`PR #63`), `F-13` Occupancy/Revenue Analytics (`PR #64`), `F-14` CORS Allowlist Hardening (`TD-01`) & Final UI Polish (`PR #65`); **`148/148`** tests passing. |

---

## B.3 Two Selected Issue / PR Chains (From Different Sprints)

### Chain 1 — Sprint 1 Maintenance / Lab 7 (`v0.1.2-lab7`, November 2026)
- **GitHub Issue:** [Issue #47](https://github.com/Phenwatsa/singslot-karaoke/issues/47) (`[Lab 7 - Issue 2] TDD Implementation (RED/GREEN), Regression Verification & Cloud Run Release`)
- **Pre-Implementation Contract Gate:** [Issue #45](https://github.com/Phenwatsa/singslot-karaoke/issues/45) / [PR #49](https://github.com/Phenwatsa/singslot-karaoke/pull/49) (`docs/lab7-issue-1-contract-impact`, merged `17a5a53` on `2026-11-25`) revised `srs.md`, `contracts.md`, and `tests.md` to `v1.3.0` prior to code.
- **Feature Branch:** `feat/lab7-issue-2-booking-rules-pricing`
- **Primary Author:** `@lephirada` | **Peer Reviewer:** `@Phenwatsa`
- **TDD RED $\rightarrow$ GREEN Evidence:**
  - **RED (`70d3b3d`, `2026-11-25`):** Added `server/tests/lab7-rules-pricing.test.ts` (`TEST-02b`, `TEST-03c`, `TEST-04g`–`04j`) — confirmed failing `5/5` on pre-change baseline `17a5a53`.
  - **GREEN (`38a2b92`, `2026-11-25`):** Added additive Prisma migration `20261125000000_add_room_pricing_and_booking_total`, deterministic `users -> rooms` row locking for `BR-11` 6h quota, `BR-01` Peak 3h cap, `BR-04` 60m cutoff, and server-authoritative `BR-12` `totalPrice` — all tests passing.
- **Substantive Peer Review (`PR #50`, `2026-11-25`):**
  - `@Phenwatsa` **Requested Changes (P2):** Identified that `client/src/components/booking/BookingModal.tsx` still checked only `isPastBangkokSlot` rather than the new 60-minute cutoff, allowing users to submit cutoff slots from the UI.
  - `@lephirada` resolved in commit **`a32592c`** (`fix(ui): enforce 60-minute online booking cutoff in BookingModal`), preserving the exact 60-minute permitted boundary.
  - `@Phenwatsa` **Approved** PR #50 (`docs/labs/lab-07/reviewer.md`).
- **Staging Integration & Main Release:** Merged into `sprint-1-staging` via [PR #50](https://github.com/Phenwatsa/singslot-karaoke/pull/50) (`aa8fa59`, `2026-11-25`) $\rightarrow$ promoted to `main` via Release [PR #51](https://github.com/Phenwatsa/singslot-karaoke/pull/51) (`7ddc0a0`, tagged `v0.1.2-lab7`, deployed to Cloud Run `singslot-00006-49h`).

---

### Chain 2 — Sprint 3 Final Delivery (`v0.3.0-final`, December 2026)
- **GitHub Issue:** [Issue #58](https://github.com/Phenwatsa/singslot-karaoke/issues/58) (`[Final - Issue 1] Implement Room Management CRUD (F-12)`)
- **Pre-Implementation Contract Gate:** Contract 11 (`docs/sprints/sprint-3/contracts.md` §2.2, merged earlier in [PR #46](https://github.com/Phenwatsa/singslot-karaoke/pull/46) on `2026-11-25`).
- **Feature Branch:** `feat/sprint3-room-crud`
- **Primary Author:** `@Phenwatsa` | **Peer Reviewer:** `@lephirada`
- **TDD RED $\rightarrow$ GREEN Evidence:**
  - **RED (`7d59119`, `2026-12-03`):** Added `server/tests/sprint3-rooms.test.ts` (`TEST-13`) — confirmed failing `4/4` (`404 Not Found`) before implementation.
  - **GREEN (`521c017`, `2026-12-04`):** Implemented `POST /api/rooms`, `PATCH /api/rooms/:id`, `DELETE /api/rooms/:id` (soft-deactivate `isActive = false`), Staff `?includeInactive=true`, and `StaffRoomManagementPanel.tsx` inside `<GlassCard>` — `TEST-13` passing `4/4` (`138/138` total).
- **Substantive Peer Review (`PR #63`, `2026-12-04`):**
  - `@lephirada` **Requested Changes:** Caught a **Contract 11 §2.2 scope mismatch** — `PATCH /api/rooms/:id` and the Edit Room modal exposed updating `type`, whereas Contract 11 limits `PATCH` strictly to `capacity`, `hourlyRate`, `description`, and `isActive`.
  - `@Phenwatsa` resolved in commit **`064e8fb`** (`fix(rooms): restrict PATCH /api/rooms/:id and Edit Modal per Contract 11`), disabled `Tier` in Edit mode, and added an explicit `TEST-13` assertion verifying `PATCH { type }` returns `400 INVALID_INPUT` and booking a deactivated room returns `404 ROOM_NOT_FOUND`.
  - `@lephirada` **Approved** PR #63 (`docs/sprints/sprint-3/reviewer.md`, recorded in `1c7ce44`).
- **Staging Integration & Main Release:** Merged into `sprint-1-staging` via [PR #63](https://github.com/Phenwatsa/singslot-karaoke/pull/63) (`95af069`, `2026-12-04`) $\rightarrow$ integrated with `F-13` ([PR #64](https://github.com/Phenwatsa/singslot-karaoke/pull/64), `72acbbd`) and `F-14` CORS Hardening ([PR #65](https://github.com/Phenwatsa/singslot-karaoke/pull/65), TDD RED `9926e05` $\rightarrow$ GREEN `50532c6` $\rightarrow$ `94f55ad`) $\rightarrow$ promoted to `main` via Release [PR #66](https://github.com/Phenwatsa/singslot-karaoke/pull/66) (`32b75c0`, tagged **`v0.3.0-final`**, `2026-12-11`).

---

## B.4 Team Contribution Summary (Sprints 1–3 & Labs 5–7)

Both engineers contributed equally across architecture, backend/frontend implementation, automated testing, peer review, cloud deployment, and documentation:

| Engineer | GitHub | Key Ownership & Delivered Contributions | Peer Review Role |
| :--- | :---: | :--- | :--- |
| **Penwatsa Saengyenpan** | `@Phenwatsa` | Baseline scaffolding & Prisma schema; `F-01` Auth/RBAC (`Issue #2`), `F-04` Booking Engine (`Issue #4`), `F-06` Staff Master Schedule; Lab 5 CI/Docker; Lab 6 Defect Fixes `DEF-SS-01`–`03` (`Issue #34`); Lab 7 Impact Analysis (`Issue #45`) & Metrics/Post-Deploy Verification (`Issue #48`); Sprint 3 **`F-12` Room CRUD (`Issue #58`, PR #63)** & **`F-14` CORS Hardening (`TD-01`) + Final UI Polish (`Issue #60`, PR #65)**; Final Spec/README sync & Final PDF Parts A, B, and Demo Video. | Reviewed `F-02`/`F-03`/`F-05`, Lab 6 UAT Triage, Lab 7 `Issue #47` (PR #50 — caught P2 cutoff gap), Sprint 2 `F-07`–`F-10` (PR #52), Sprint 3 `F-11` (PR #54), `F-13` (PR #64), and Final Release `v0.3.0-final` (PR #66). |
| **Phirada Lekpaeng** | `@lephirada` | Baseline scaffolding & UI design system (`AppLayout`, `GlassCard`); `F-02`/`F-03` Room Catalog & Availability (`Issue #3`), `F-05` My Bookings (`Issue #6`); Lab 5 Cloud Run & CD pipeline; Lab 6 Partner UAT Plan, Execution & Triage Sign-off (`Issues #32, #33, #35`); Lab 7 TDD Rules/Pricing Implementation & `v0.1.2-lab7` release (`Issue #47`, PR #50/#51); Sprint 2–3 Contracts (`PR #46`), Sprint 2 Complete `F-07`–`F-10` (`PR #52`/`#53`), Sprint 3 `F-11` Self-Registration (`PR #54`/`#57`), **`F-13` Occupancy & Revenue Analytics (`Issue #59`, PR #64)**, and **Final Release `v0.3.0-final` (`Issue #61`, PR #66)**; Final Traceability & Final PDF Parts C, D, and Demo Video. | Reviewed `F-01`/`F-04`, Lab 6 Fixes (`Issue #34`), Lab 7 `Issue #45` (PR #49) & `Issue #48` (PR #56 — caught README gate & PR #54 status), Sprint 3 `F-12` (PR #63 — caught Contract 11 `PATCH type` mismatch), and `F-14` (PR #65 — caught `ai-use.md` sync & UI evidence). |

---

## B.5 Brief AI-Use Declaration

- **Tools Used:** Antigravity AI coding assistant (Gemini models) for specification drafting, TDD test scaffolding, Express/Prisma/React implementation assistance, debugging, and documentation structuring.
- **Human Governance & Verification:** All architectural decisions, business rules, and scope boundaries were governed by human-reviewed specs and contracts (`AGENTS.md` Spec-First rules). AI was strictly prohibited from autonomous Git writes (`git commit`/`push`/`merge`); all commits, peer reviews, live GCP Cloud Run deployments, manual UI/API checks, and UAT executions were performed and verified by the two engineers.
- **Audit Logs:** Detailed chronological prompt intents, tools, and concrete outcomes across Sprints 1–3 and Labs 5–7 are maintained in [`docs/ai-use.md`](../ai-use.md) (indexing `docs/sprints/sprint-{1,2,3}/ai-use.md` and `docs/labs/lab-0{5,6,7}/ai-use.md`).
