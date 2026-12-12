# Part C — Final Requirements and Verification Traceability (20 Points)

**Assessed Final Release:** `v0.3.0-final` (`main` commit `32b75c0`, Release PR #66)  
**Complete Specification Documents:** Embedded directly in the submitted LEB2 PDF (`final_sec131_singslot.pdf`, exported from the team's assembled Google Doc; binary PDF is submitted directly to LEB2 rather than committed to Git) under **Appendices A–D** (see cross-reference table below).

---

## C.1 Complete Specifications Appendix Index

| **Appendix** | **Document Title & Version** | **Repository Source** | **PDF Page** |
| :---: | :--- | :--- | :---: |
| **Appendix A** | Final Software Requirements Specification (`SRS v1.5.0`) | `docs/system-specifications/srs.md` | `p. 33–41` |
| **Appendix B** | Final Feature Inventory (`v1.5.0`, `F-01`–`F-14`) | `docs/system-specifications/features.md` | `p. 42–45` |
| **Appendix C** | Final System-Level Software Design Specification (`SDS v1.5.0`) | `docs/system-specifications/system-sds.md` | `p. 46–56` |
| **Appendix D** | Complete Sprint 1, Sprint 2 & Sprint 3 Feature Contracts, AC & STS | `docs/sprints/sprint-{1,2,3}/contracts.md` | `p. 57–84` |

---

## C.2 Final Requirements-to-Verification Traceability Matrix (`FR-01`–`FR-14`, `BR-01`–`BR-12`, `NFR-01`–`NFR-05`)

Every baseline Functional Requirement, Business Rule, and Non-Functional Requirement is mapped below to its Feature, Sprint, AC/Target, Planned & Actual Verification, and Final Result on **`v0.3.0-final` (`32b75c0`)**. Zero requirements were deleted or silently skipped.

| **Req ID & Feature** | **Sprint** | **AC or Measurable Target** | **Actual Verification (Test ID; File / Method)** | **Final Result & Version** |
| :--- | :---: | :--- | :--- | :---: |
| **FR-01** (`F-01` Auth & Session) | Sprint 1 | `AC-01`, `01a`, `01b`, `01e` (Login, Logout, `/api/auth/me`) | `TEST-01`, `01a`, `01b`, `01e`; `server/tests/auth.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-02** (`F-02` Room Catalog) | Sprint 1 (Rev. Lab 7) | `AC-02`, `AC-02b` (9 rooms + flat `hourlyRate` 200/350/500) | `TEST-02`, `TEST-02b`; `availability.test.ts`, `lab7-rules-pricing.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-03** (`F-03` Availability) | Sprint 1 (Rev. Lab 7) | `AC-03`, `AC-03c` (14 slots 0..13, `isWithinCutoff`, `isPast`) | `TEST-03`, `TEST-03c`; `availability.test.ts`, `lab7-rules-pricing.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-04** (`F-04` Online Booking) | Sprint 1 (Rev. Lab 7) | `AC-04a`, `04g`–`04j` (1–5h Off-Peak, 1–3h Peak, 60m cutoff, 6h quota, `totalPrice`) | `TEST-04a`, `04g`–`04j`; `booking.test.ts`, `lab7-rules-pricing.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-05** (`F-05` My Bookings) | Sprint 1 (Rev. Lab 7) | `AC-05`, `AC-05b`, `AC-04j` (Owner list/detail + `totalPrice` + `403` isolation) | `TEST-05`, `05b`, `04j`; `views.test.ts`, `lab7-rules-pricing.test.ts` + Live GCP | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-06** (`F-06` Master Schedule) | Sprint 1 (Rev. Lab 7) | `AC-06`, `AC-04j` (Staff-only 9-room schedule + `totalPrice`) | `TEST-06`, `04j`; `views.test.ts`, `lab7-rules-pricing.test.ts` + Live GCP | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-07** (`F-07` Walk-in Counter) | Sprint 2 | `AC-07` (`WALK_IN`, `!isPast`, exempt from online-only rules, `totalPrice`) | `TEST-07`; `server/tests/sprint2.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-08** (`F-09` Room Blocks) | Sprint 2 | `AC-08`, `AC-08b` (Staff CRUD `RoomBlock`, `409 BLOCK_CONFLICT`) | `TEST-08`, `TEST-08b`; `server/tests/sprint2.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-09** (`F-08` Cancellation) | Sprint 2 | `AC-09`, `AC-09a` (`CANCELLED`, slot release, 24h policy) | `TEST-09`, `TEST-09a`; `server/tests/sprint2.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-10** (`F-08` Rescheduling) | Sprint 2 | `AC-10` (24h policy, atomic swap, `totalPrice` recalc, `excludeBookingId`) | `TEST-10`; `server/tests/sprint2.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-11** (`F-10` Search & Filter) | Sprint 2 | `AC-11` (Phone, date/range, roomType, status; Staff only) | `TEST-11`; `server/tests/sprint2.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-12** (`F-11` Self-Register) | Sprint 3 | `AC-12` (`201`, `bcrypt >= 10`, `409` dup, forced `CUSTOMER`) | `TEST-12`; `server/tests/sprint3-register.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **FR-13** (`F-12` Room CRUD) | Sprint 3 | `AC-13` (Staff `POST`/`PATCH`/`DELETE` soft-deactivate, `403` Customer) | `TEST-13`; `server/tests/sprint3-rooms.test.ts` + Live GCP | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **FR-14** (`F-13` Analytics) | Sprint 3 | `AC-14` (`GET /api/reports/summary`, numeric fixture, `403` Customer) | `TEST-14`; `server/tests/sprint3-reports.test.ts` + Live GCP | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **BR-01** (`F-04` Contiguous & Peak) | Sprint 1 (Rev. Lab 7) | 1–5h Off-Peak; max 3h overlapping Peak `18:00–22:00` (`400 PEAK_DURATION_EXCEEDED`) | `TEST-04a`, `04b`, `04h`; `booking.test.ts`, `conflict.test.ts`, `lab7-rules-pricing.test.ts` + Live GCP | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **BR-02** (`F-04` Exclusive Lock) | Sprint 1 (Rev. Lab 6) | 1 active claim per slot; `FOR UPDATE` room lock (`DEF-SS-01`) | `TEST-04b`, `04e`, `DEF-SS-01`; `conflict.test.ts`, `lab6-defects.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **BR-03** (`F-02`/`F-03` Window) | Sprint 1 | Operating hours `10:00–24:00` ICT (`slotIndex 0..13`) | `TEST-03`, `TEST-04c`; `availability.test.ts`, `booking.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **BR-04** (`F-03`/`F-04` 60m Cutoff) | Sprint 1 (Rev. Lab 7) | Online cutoff `>= 60m` before start; `isPast` preserved for Walk-in | `TEST-03c`, `04c`, `04g`; `booking.test.ts`, `lab7-rules-pricing.test.ts` | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **BR-05** (`F-04` Capacity) | Sprint 1 | `1 <= partySize <= room.capacity` (`400 EXCEEDS_CAPACITY`) | `TEST-04d`; `server/tests/booking.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **BR-06** (`F-04` Concurrency) | Sprint 1 | Parallel conflicting requests -> one `201`, one `409` | `TEST-04e`; `server/tests/conflict.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **BR-07** (`F-05`/`F-08` Privacy) | Sprint 1–2 | Cross-customer read/cancel/reschedule -> `403 FORBIDDEN` | `TEST-05b`, `TEST-09`; `views.test.ts`, `sprint2.test.ts` + Live GCP | PASS (`v0.3.0-final` / `32b75c0`) |
| **BR-08** (Staff RBAC) | Sprint 1–3 | All Staff endpoints reject `CUSTOMER` with `403 FORBIDDEN` | `TEST-01c`, `06`, `07`, `08`, `11`, `13`, `14` + Live GCP | PASS (`v0.3.0-final` / `32b75c0`) |
| **BR-09** (`F-08` 24h Notice) | Sprint 2 | Cancel/reschedule `< 24h` -> `400 CANCELLATION_WINDOW_EXPIRED`; `== 24h` permitted | `TEST-09a`; `server/tests/sprint2.test.ts` | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **BR-10** (`F-09` Block Non-Conflict) | Sprint 2 | Block overlapping `CONFIRMED` booking -> `409 BLOCK_CONFLICT` | `TEST-08b`; `server/tests/sprint2.test.ts` | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **BR-11** (`F-04`/`F-08` 6h Quota) | Lab 7 & Sprint 2 | Max `6` confirmed online hrs/customer/day (`users -> rooms` lock) | `TEST-04i`, `TEST-10`; `lab7-rules-pricing.test.ts`, `sprint2.test.ts` | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **BR-12** (`F-02`..`F-13` Pricing) | Lab 7 & Sprint 2–3 | Flat tier `hourlyRate` (200/350/500) & authoritative `totalPrice` | `TEST-02b`, `04j`, `07`, `10`, `13`, `14` + Live GCP | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **NFR-01** (Password Security) | Sprint 1 & 3 | `bcrypt` hash with salt rounds `>= 10`; never exposed in JSON | `TEST-01d`, `TEST-12`; `auth.test.ts`, `sprint3-register.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **NFR-02** (Auth & CORS Security) | Sprint 1–3 | `401`/`403` on protected routes + `CORS_ORIGIN` allowlist (`TD-01`) | `TEST-01b`, `01c`, `05b`, `07`–`14`, `14-POLISH` + Live GCP checks | PASS (TDD) (`v0.3.0-final` / `32b75c0`) |
| **NFR-03** (ACID Transactions) | Sprint 1–2 | Fault-injection rollback leaves `0` orphaned rows | `TEST-04f`; `server/tests/booking.test.ts` | PASS (`v0.3.0-final` / `32b75c0`) |
| **NFR-04** (Query Latency) | Sprint 2 | `GET /api/availability` `< 200 ms` with `>= 50` bookings | `TEST-03b`; `server/tests/sprint2.test.ts` (**Measured: `84 ms`** on 54 bookings) | PASS (`v0.3.0-final` / `32b75c0`) |
| **NFR-05** (Container & Durability) | Lab 5–7 & Final | Multi-stage Docker + Cloud Run + Cloud SQL durability across restarts | `docker.test.ts`, `ready.test.ts`, `ci.test.ts`, `Deploy demo #8` (`singslot-00010-229`, `sha256:61422f66...`, Smoke Tests PASS + cross-revision Cloud SQL durability) | PASS (`v0.3.0-final` / `32b75c0`) |
