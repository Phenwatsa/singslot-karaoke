# Lab 7 Peer Review Record & Audit Trail

## Project: SingSlot — Karaoke Room Reservation & Management System

**Course:** CPE 334 Introduction to Software Engineering in the Age of AI Agents (1/2026)  
**Target:** Lab 7 (Software Maintenance Metrics and Release Readiness)  
**Team Members:** `@Phenwatsa` & `@lephirada` (Equal Engineering Partners)  
**Repository:** `https://github.com/Phenwatsa/singslot-karaoke`

---

## 1. Peer Review Policy & Chronological Discipline

1. **Contract Review Before Code Implementation (Lab 7 Part A):** The revised specifications, impact analysis, and Software Test Specification (`[Lab 7 - Issue 1]`) must receive substantive teammate review and merge into `sprint-1-staging` **before** any Lab 7 test or implementation commits begin in `[Lab 7 - Issue 2]`.
2. **Equal Reciprocal Review (No Self-Approval):** Every Pull Request targeting `sprint-1-staging` or `main` must be reviewed and approved by the other partner with concrete technical verification comments.
3. **Chronological Audit Trail:** All review comments, developer responses, revisions, commit SHAs, and final approvals are recorded sequentially below for direct inclusion in the self-contained Lab 7 PDF submission.

---

## 2. Summary of Lab 7 Issues & Pull Requests

|    Issue    | Title / Scope                                                                                   | Primary Owner |   Reviewer   | Branch Name                               | PR Target                                                                            |    Status    |            Verdict             |
| :---------: | :---------------------------------------------------------------------------------------------- | :-----------: | :----------: | :---------------------------------------- | :----------------------------------------------------------------------------------- | :----------: | :----------------------------: |
| **Issue 1** (#45) | `[Lab 7 - Issue 1] Sprint 1 Adaptive Change Request, Impact Analysis & Contract Revision`       | `@Phenwatsa`  | `@lephirada` | `docs/lab7-issue-1-contract-impact`       | [PR #49](https://github.com/Phenwatsa/singslot-karaoke/pull/49) (`sprint-1-staging`) |  **Merged**  |    **Approved (`17a5a53`)**    |
| **Issue 2** (#47) | `[Lab 7 - Issue 2] TDD Implementation (RED/GREEN), Regression Verification & Cloud Run Release` | `@lephirada`  | `@Phenwatsa` | `feat/lab7-issue-2-booking-rules-pricing` | [PR #50](https://github.com/Phenwatsa/singslot-karaoke/pull/50) $\rightarrow$ [PR #51](https://github.com/Phenwatsa/singslot-karaoke/pull/51) (`v0.1.2-lab7`) |  **Merged**  | **Approved (`aa8fa59` / `7ddc0a0`)** |
| **Issue 3** (#48) | `[Lab 7 - Issue 3] Post-Deployment Verification, Engineering Metrics & Release Readiness`       | `@Phenwatsa`  | `@lephirada` | `docs/lab7-issue-3-metrics-readiness`     | [PR #56](https://github.com/Phenwatsa/singslot-karaoke/pull/56) (`sprint-1-staging`) $\rightarrow$ [PR #57](https://github.com/Phenwatsa/singslot-karaoke/pull/57) (`main`, `v0.3.0-rc1`) |  **Merged**  | **Approved (`42e445c`)** |

---

## 3. Detailed Peer Review Logs

### 📌 Lab 7 — Issue 1: Sprint 1 Adaptive Change Request, Impact Analysis & Contract Revision

- **PR Link:** [PR #49](https://github.com/Phenwatsa/singslot-karaoke/pull/49)
- **Branch:** `docs/lab7-issue-1-contract-impact`
- **Primary Owner:** `@Phenwatsa`
- **Reviewer:** `@lephirada`
- **PR Target:** `sprint-1-staging`
- **Reviewed Commit SHA:** `71b7059669a1ac41df6b11edfa82aa3137077c71`
- **Review Date:** `2026-11-25`
- **Status:** **Approved (Pre-Implementation Contract Gate Cleared)**
- **Verdict:** **Ready to Merge**

#### 🔍 Review Discussion & Verification Notes

- **Developer (`@Phenwatsa`):**

  > Completed the pre-implementation Change Impact Analysis (`docs/labs/lab-07/change-impact.md`) and versioned all affected engineering specifications from `v1.2.0` to `v1.3.0` (`srs.md`, `features.md`, `system-sds.md`, `traceability.md`, `docs/sprints/sprint-1/contracts.md`, and `docs/sprints/sprint-1/tests.md` §8 with Planned / Pre-Implementation STS entries `TEST-02b`, `TEST-03c`, and `TEST-04g`–`TEST-04j` while keeping historical Sprint 1 §1–§7 logs frozen). Preserved `AC-03b`/`TEST-03b` for Sprint 2 `NFR-04`, aligned `NFR-05` naming with SRS (`Container Readiness & Durability`), explicitly documented `!isOccupied && !isPast` for future Staff Walk-in (`F-07`) availability, and documented self-exclusion (`id != targetBookingId`) in `BR-11` for Sprint 2 rescheduling (`F-08`). Zero application or test code has been modified in this PR. Ready for your pre-implementation contract review.

- **Reviewer (`@lephirada`):**

  > The documentation is consistent with the project requirements, preserves the existing test history, and clearly distinguishes planned test cases from executed test results. The PR remains within the intended documentation scope, and all required checks have passed.
  > No further issues were found. The changes are satisfactory and approved.
  - **Status:** **Approved**

- **Developer Response (`@Phenwatsa`):**

  > Thank you @lephirada for the review and approval! I have recorded the peer review approval in `docs/labs/lab-07/reviewer.md`. PR #49 is ready to merge into `sprint-1-staging`.

- **Outcome:** PR #49 approved by `@lephirada` on 2026-11-25 and cleared for merge into `sprint-1-staging` prior to Lab 7 Issue 2 implementation.

---

### 📌 Lab 7 — Issue 2: TDD Implementation (RED/GREEN), Regression Verification & Cloud Run Release

- **Branch:** `feat/lab7-issue-2-booking-rules-pricing`
- **Primary Owner:** `@lephirada`
- **Reviewer:** `@Phenwatsa`
- **PR Target:** `sprint-1-staging` $\rightarrow$ `main`
- **TDD Commit Trail:** RED `70d3b3d` $\rightarrow$ GREEN `38a2b92` $\rightarrow$ Review Fix `a32592c`
- **Review Date:** `2026-11-25`
- **Status:** **Approved**
- **Verdict:** **Ready to Merge**

#### 🔍 Review Discussion & Verification Notes

- **Reviewer (`@Phenwatsa`) — Initial Review: Requested Changes**

  > **[P2] Enforce the 60-minute cutoff in `BookingModal`**
  > The booking modal currently checks only `isPastBangkokSlot`, so slots within the 60-minute online booking cutoff remain selectable and submittable from this flow, even though the API rejects them. Please apply the same cutoff boundary in the UI, disable or indicate affected slots, and preserve the exact 60-minute permitted boundary.

- **Developer Response (`@lephirada`) — Commit `70d3b3d`, `38a2b92`, `a32592c`:**

  > Resolved P2 in `a32592c`: Added `isWithinOnlineCutoffSlot` in `client/src/utils/date.ts` (preserving the exact 60-minute permitted boundary) and enforced it in `client/src/components/booking/BookingModal.tsx` to disable cutoff slots (`(Within 60m cutoff)`) and block submission. Verified `typecheck`, `build:client`, and all `12/12` client tests pass.

- **Reviewer (`@Phenwatsa`) — Final Approval:**

  > **Review: Approved**
  > The requested changes have been implemented and verified.
  >
  > - The 60-minute online booking cutoff is now enforced in `BookingModal`, including slot selection and submission validation.
  > - The exact 60-minute boundary remains permitted, consistent with the backend logic.
  > - Pricing, migration/backfill, Peak-Hour limits, and daily booking quota were reviewed with no blocking issues found.
  > - CI checks passed successfully.
  - **Status:** **Approved**

- **Outcome:** Feature PR #50 approved by `@Phenwatsa` on 2026-11-25, merged into `sprint-1-staging` (`aa8fa59`), promoted to `main` via PR #51 (`7ddc0a0`), deployed to Cloud Run revision `singslot-00006-49h` (Run `#45608475633`), and tagged `v0.1.2-lab7`.

---

### 📌 Lab 7 — Issue 3: Post-Deployment Verification, Engineering Metrics & Release Readiness

- **GitHub Issue:** [Issue #48](https://github.com/Phenwatsa/singslot-karaoke/issues/48)
- **PR Link:** [PR #56](https://github.com/Phenwatsa/singslot-karaoke/pull/56)
- **Branch:** `docs/lab7-issue-3-metrics-readiness`
- **Primary Owner:** `@Phenwatsa`
- **Reviewer:** `@lephirada`
- **PR Target:** `sprint-1-staging`
- **Reviewed Commit SHA:** `3667f6f0f84fee4e00553c685629327c30be1a21`
- **Review Date:** `2026-11-28` (`2026-11-28T15:50:39Z`)
- **Status:** **Approved**
- **Verdict:** **Ready to Merge**

#### 🔍 Review Discussion & Verification Notes

- **Developer (`@Phenwatsa`) — Initial Submission (`01bd0c8` → `64898a2`):**

  > Completed Lab 7 Issue #48 deliverables:
  > 1. **Post-Deployment Live Checks (`docs/labs/lab-07/post-deploy-checks.md`):** Verified active Cloud Run revision `singslot-00007-vd5` (`6d0f23cc`, `sha256:d898f7a8...`) across all 12 checks (`EVD-PD-01`–`EVD-PD-12`) covering `hourlyRate`, server-authoritative `totalPrice` with tamper rejection (`BK-20261220-HQL6`, `700 THB`), Peak-Hour 3h cap (`400 PEAK_DURATION_EXCEEDED`), 60-minute cutoff (`400 CANNOT_BOOK_PAST_SLOT`), 6-hour daily quota (`409 DAILY_QUOTA_EXCEEDED`), preserved `BR-07`/`BR-08` `403` isolation, Staff Master Schedule visibility, and clean cancellation teardown. Archived sanitized screenshots in `docs/screenshots/lab-07/`.
  > 2. **Engineering Metrics & Release Readiness (`docs/labs/lab-07/metrics-readiness.md`):** Compiled 5 dated, offline-reconcilable metrics (`23` completed issues, `27` merged PRs, `130/130` passing tests, `0` open defects, `39/40` recent CI/CD runs / `27/27` in Lab 7–Sprint 2 window) with per-item source tables (`M1`, `M2`, `M5`), an 81-word (`<= 100`) action plan focused on `TD-01`, honest `READY` Release Readiness Checklist (including manual verification and defect summary), separate Technical Debt register (`TD-01`–`TD-03` with explicit priorities), full Version Traceability Table (`v0.1.0-sprint1` $\rightarrow$ `v0.1.2-lab7` $\rightarrow$ `v0.2.0-sprint2`), concise retrospective, contribution summary, and known limitations.
  >
  > Ready for `@lephirada` peer review.

- **Reviewer (`@lephirada`) — Pre-Approval Review Findings (Requested Changes):**

  > Two remaining items must be updated before approval:
  > 1. **README & Setup/Run Instructions:** Add an explicit verification gate in the Release Readiness Checklist (`D.1`) confirming that `README.md` and local setup/configuration/run instructions are complete and consistent with the current environment.
  > 2. **`F-11` / PR #54 Current Status:** Section `D.6` (and the PR #56 description) still describe `F-11` as "currently in open PR #54", whereas PR #54 was already merged on `2026-11-27 12:33:50 ICT`. Keep the historical `2026-11-27 12:30 ICT` metrics snapshot unchanged, and update `D.6` and the PR description to reflect the merged status of PR #54.

- **Developer Response (`@Phenwatsa`) — Revisions (`26e8ea4`, `bf8c384`, `3667f6f`):**

  > Resolved both items:
  > 1. Added Row 8 (**README & Setup/Run Instructions — `PASS`**) to Section `D.1` and updated Section `D.6` item 1 in `docs/labs/lab-07/metrics-readiness.md` to record that `F-11` (PR #54) merged on `2026-11-27`, while preserving the `12:30 ICT` metrics snapshot (`26e8ea4`).
  > 2. Updated `README.md` environment variables (`STAFF_PASSWORD`, `CUSTOMER_PASSWORD`) and setup/build instructions (`bf8c384`), and cleanly merged `sprint-1-staging` README updates from PR #54 (`3667f6f`).
  > 3. Updated the PR #56 description to reflect PR #54's merged status and the verified `81`-word Part C action plan. Ready for final re-check.

- **Reviewer (`@lephirada`) — Final Approval (`2026-11-28T15:50:39Z`, Commit `3667f6f`):**

  > Approved.
  >
  > The Lab 7 Issue 3 deliverables have been reviewed and meet the required submission criteria.
  >
  > - Post-deployment verification includes 12 documented checks with supporting evidence.
  > - All five engineering metrics are supported by embedded source tables and are reconcilable.
  > - The action plan meets the 100-word limit and identifies a responsible owner and milestone.
  > - The release readiness checklist, technical debt register, version traceability, and retrospective are complete.
  > - README and setup/run instructions are documented.
  > - No exposed credentials or secrets were identified in the submitted evidence.
  > - CI & Docker Build passed on the latest commit.
  >
  > No blocking issues remain. Approved for merge into sprint-1-staging.
  - **Status:** **Approved**

- **Developer Response (`@Phenwatsa`):**

  > Thank you `@lephirada` for the thorough review and approval! Recorded the full review discussion, revisions, and approval verdict in `docs/labs/lab-07/reviewer.md`. PR #56 is ready to merge into `sprint-1-staging`.

- **Outcome:** PR #56 approved by `@lephirada` on `2026-11-28` (`3667f6f`), merged into `sprint-1-staging` (`42e445c`), and promoted to `main` via Release [PR #57](https://github.com/Phenwatsa/singslot-karaoke/pull/57) (`v0.3.0-rc1`).
