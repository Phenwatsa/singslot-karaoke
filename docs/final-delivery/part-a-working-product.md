# Part A — Final Working Product (35 Points)

**Project:** SingSlot — Karaoke Room Reservation & Management System  
**Assessed Final Release:** `v0.3.0-final` (`main` commit `32b75c0`, Release PR #66, Cloud Run revision `singslot-00010-229`)  
**Deployed Live URL:** `https://singslot-4o7kwmd5ma-as.a.run.app` (GCP Cloud Run `asia-southeast1` + Cloud SQL PostgreSQL 16)  
**Verification Date:** 11 December 2026  

---

## A.1 Complete Product Feature & Completion Table (Sprints 1–3)

All 14 baseline features (`F-01`–`F-14`), 14 functional requirements (`FR-01`–`FR-14`), 12 business rules (`BR-01`–`BR-12`), 5 non-functional requirements (`NFR-01`–`NFR-05`), and the Lab 6 enhancement (`DEF-SS-04 (4B)` / `TD-01`) are **100% implemented** on `v0.3.0-final` (`32b75c0`):
- **Automated Verification (`148/148` PASS under `--runInBand`):** Verifies all `14/14` FRs, `12/12` BRs, and `5/5` NFRs — including database-level `NFR-01` bcrypt inspection (`TEST-01d`, `TEST-12`), `NFR-03` ACID fault-injection rollback (`TEST-04f`), `NFR-04` query latency benchmark (`TEST-03b`: `84 ms < 200 ms`), and `NFR-05` Docker/readiness tests.
- **Live GCP Cloud Run Verification (`singslot-00010-229`):** Verifies end-to-end UI workflows (`Figures A.1–A.6`, `A.9–A.13`), live backend `200`/`401`/`403`/`400` security & rule enforcement (`Figures A.7–A.8`), post-deploy smoke tests (`Figure D.1`), and Independent UAT acceptance (`20/20 PASS`, `docs/final-delivery/uat-retest-v0.3.0-final.md`).

| Feature ID | Feature Name | Linked Req / BR / NFR | Sprint | Final Status (`v0.3.0-final`) | Verification Evidence |
| :---: | :--- | :--- | :---: | :---: | :--- |
| **F-01** | Seeded User Authentication & Session Lifecycle | `FR-01`, `BR-08`, `NFR-01`, `NFR-02` | Sprint 1 | **COMPLETE & VERIFIED** | `TEST-01`..`01e` (`auth.test.ts`), Fig. A.9, Live GCP API checks |
| **F-02** | Room Catalog Display (9 Suites + Flat Pricing) | `FR-02`, `BR-03`, `BR-12` | Sprint 1 (Rev. Lab 7) | **COMPLETE & VERIFIED** | `TEST-02`, `TEST-02b`, Fig. A.10 |
| **F-03** | Server-Calculated 14-Slot Availability Query | `FR-03`, `BR-03`, `BR-04`, `BR-12`, `NFR-04` | Sprint 1 (Rev. Lab 7) | **COMPLETE & VERIFIED** | `TEST-03`, `TEST-03b`, `TEST-03c`, Fig. A.11 |
| **F-04** | Customer Online Booking & Conflict Prevention | `FR-04`, `BR-01`–`06`, `BR-11`, `BR-12`, `NFR-03` | Sprint 1 (Rev. Lab 7) | **COMPLETE & VERIFIED** | `TEST-04a`..`04j`, Fig. A.1 & A.3, Live GCP API |
| **F-05** | Customer My Bookings & Booking Detail Isolation | `FR-05`, `BR-07`, `BR-12`, `NFR-02` | Sprint 1 (Rev. Lab 7) | **COMPLETE & VERIFIED** | `TEST-05`, `TEST-05b`, Fig. A.2, Live GCP `403` check |
| **F-06** | Staff Master Schedule Inspection | `FR-06`, `BR-08`, `BR-12` | Sprint 1 (Rev. Lab 7) | **COMPLETE & VERIFIED** | `TEST-06`, Fig. A.4 |
| **F-07** | Staff Walk-in Booking Counter | `FR-07`, `BR-01`, `BR-02`, `BR-05`, `BR-06`, `BR-08`, `BR-12`, `NFR-03` | Sprint 2 | **COMPLETE & VERIFIED** | `TEST-07` (`sprint2.test.ts`), Fig. A.12 |
| **F-08** | Booking Cancellation & Rescheduling (24h Policy) | `FR-09`, `FR-10`, `BR-07`, `BR-09`, `BR-11`, `BR-12` | Sprint 2 | **COMPLETE & VERIFIED** | `TEST-09`, `TEST-09a`, `TEST-10` (`sprint2.test.ts`), Fig. A.2 |
| **F-09** | Staff Slot Maintenance & Blockout (`RoomBlock`) | `FR-08`, `BR-08`, `BR-10` | Sprint 2 | **COMPLETE & VERIFIED** | `TEST-08`, `TEST-08b` (`sprint2.test.ts`), Fig. A.13 |
| **F-10** | Staff Multi-Criteria Booking Search & Filter | `FR-11`, `BR-08` | Sprint 2 | **COMPLETE & VERIFIED** | `TEST-11` (`sprint2.test.ts`), Fig. A.4 |
| **F-11** | Customer Online Self-Registration | `FR-12`, `NFR-01`, `NFR-02` | Sprint 3 | **COMPLETE & VERIFIED** | `TEST-12` (`sprint3-register.test.ts`), Fig. A.9 |
| **F-12** | Staff Room Management CRUD (Soft-Deactivate) | `FR-13`, `BR-08`, `BR-12`, `NFR-02` | Sprint 3 | **COMPLETE & VERIFIED** | `TEST-13` (`sprint3-rooms.test.ts`), Fig. A.5, Live GCP `403` check |
| **F-13** | Staff Occupancy & Revenue Analytics Reports | `FR-14`, `BR-08`, `BR-12`, `NFR-02` | Sprint 3 | **COMPLETE & VERIFIED** | `TEST-14` (`sprint3-reports.test.ts`), Fig. A.6, Live GCP `403` check |
| **F-14** | CORS Allowlist Hardening (`TD-01`) & Final UI Polish | `DEF-SS-04 (4B)`, `AC-14-POLISH`, `NFR-02`, `NFR-05` | Sprint 3 | **COMPLETE & VERIFIED** | `TEST-14-POLISH` (`sprint3-cors-polish.test.ts`), Live GCP CORS `403` check |

---

## A.2 Selected Live Program Demonstrations (GCP Cloud Run `v0.3.0-final`)

All screenshots below were captured directly against the final deployed production release **`v0.3.0-final`** (`32b75c0`) at `https://singslot-4o7kwmd5ma-as.a.run.app` on `2026-12-11`.

### Figure A.1 — Customer Online Booking Confirmation & Server-Calculated Pricing (`F-04`, `AC-04a`, `AC-04j`, `BR-12`)
- **Role:** `CUSTOMER` (`customer1@singslot.local`, Alice Customer)
- **Starting Conditions:** Authenticated on `v0.3.0-final`; target date `2026-12-20`; Room `M03` (`MEDIUM`, 8 pax, `฿350/hr`) slots `14:00–17:00` are open.
- **Steps:** Selected Room `M03`, start slot `14:00`, duration `3 hours`, party size `5 guests`, and submitted `POST /api/bookings/online`.
- **Expected vs. Actual:** Expected `201 Created` with unique booking code and server-calculated `totalPrice = 350 × 3 = ฿1,050`. Actual: Confirmed reservation **`BK-20261220-WC5A`** for `Room M03 (MEDIUM)`, `14:00 - 17:00 (3 hrs)`, `5 guests`, **`฿1,050`**.
- **Tested Version:** `v0.3.0-final` (`32b75c0`)

![Figure A.1 — Customer Online Booking Confirmed](../screenshots/final-release/01_gcp_booking_confirmed.png)

---

### Figure A.2 — Persistence Retrieval Across Page Reload (`F-05`, `F-08`, `AC-05`)
- **Role:** `CUSTOMER` (`customer1@singslot.local`)
- **Starting Conditions:** Reservation `BK-20261220-WC5A` created in Figure A.1; browser page reloaded.
- **Steps:** Navigated to **My Bookings (`My Reservations`)** triggering `GET /api/bookings/my`.
- **Expected vs. Actual:** Expected newly created booking to be retrieved from Cloud SQL PostgreSQL with `CONFIRMED` status, persisted `฿1,050` fare, and prior `CANCELLED`/`PAST` history intact. Actual: **`BK-20261220-WC5A`** appears under *Upcoming & Active Reservations (1)* alongside 6 historical records.
- **Tested Version:** `v0.3.0-final` (`32b75c0`)

![Figure A.2 — My Reservations Persistence](../screenshots/final-release/02_gcp_my_bookings_persistence.png)

---

### Figure A.3 — Domain Business Rule Rejection: Peak-Hour 3-Hour Cap (`F-04`, `BR-01`, `AC-04h`)
- **Role:** `CUSTOMER` (`customer1@singslot.local`)
- **Starting Conditions:** Customer opens Booking Modal for `M01` on `2026-12-20`.
- **Steps:** Selected start slot `Slot #8 (18:00 - 19:00)` (inside Peak Hours `18:00–22:00 ICT`) and duration `5 Hours` (`18:00 - 23:00`).
- **Expected vs. Actual:** Expected UI and backend to reject online Peak-Hour bookings exceeding 3 hours (`BR-01`). Actual: UI displays `฿350/hr · Peak Hours (18:00–22:00): max 3 hrs` and disables submission with **`PEAK HOURS MAX 3 HOURS`** (backend enforcement independently verified in Section A.3 Check #7 returning `HTTP 400 PEAK_DURATION_EXCEEDED`).
- **Tested Version:** `v0.3.0-final` (`32b75c0`)

![Figure A.3 — Peak-Hour Rule Rejection](../screenshots/final-release/03_gcp_peak_hour_rule_rejection.png)

---

### Figure A.4 — Cross-Role Integration: Staff Master Schedule & Multi-Criteria Search (`F-06`, `F-10`, `AC-06`, `AC-11`)
- **Role:** `STAFF` (`staff@singslot.local`, Cashier Staff)
- **Starting Conditions:** Customer booking `BK-20261220-WC5A` persisted in Cloud SQL.
- **Steps:** Signed in as Staff, opened **Master Schedule**, and selected date `2026-12-20`.
- **Expected vs. Actual:** Expected `GET /api/bookings/master?date=2026-12-20` to display the persisted customer booking across the 9-room matrix. Actual: Shows `1 reservation`, `3 hours`, and **`WC5A`** blocking `M03` slots `14:00`, `15:00`, and `16:00`.
- **Tested Version:** `v0.3.0-final` (`32b75c0`)

![Figure A.4 — Staff Master Schedule](../screenshots/final-release/04_gcp_staff_master_schedule.png)

---

### Figure A.5 — Sprint 3 Staff Room Management CRUD (`F-12`, `FR-13`, `AC-13`)
- **Role:** `STAFF` (`staff@singslot.local`)
- **Starting Conditions:** Authenticated Staff user inside `<AppLayout>` / `<GlassCard>`.
- **Steps:** Opened **Room Management** tab (`GET /api/rooms?includeInactive=true`).
- **Expected vs. Actual:** Expected full fleet table displaying tiers, capacities, hourly rates, Active/Inactive statuses, and `Add Room` / `Edit` / `Deactivate` controls. Actual: All `9 active · 0 inactive` suites (`S01`–`L03`) render cleanly with CRUD actions.
- **Tested Version:** `v0.3.0-final` (`32b75c0`)

![Figure A.5 — Staff Room Management CRUD](../screenshots/final-release/05_gcp_staff_room_management_f12.png)

---

### Figure A.6 — Sprint 3 Staff Occupancy & Revenue Analytics (`F-13`, `FR-14`, `AC-14`)
- **Role:** `STAFF` (`staff@singslot.local`)
- **Starting Conditions:** Persisted `CONFIRMED` booking `BK-20261220-WC5A` (`3 hrs`, `฿1,050`, `ONLINE`) plus prior `CANCELLED` booking `BK-20261220-HQL6` on `2026-12-20`.
- **Steps:** Opened **Analytics & Reports** tab and queried `GET /api/reports/summary?startDate=2026-12-20&endDate=2026-12-20`.
- **Expected vs. Actual:** Expected `CANCELLED` bookings excluded, `Confirmed Bookings = 1`, `Total Booked Hours = 3 hrs`, `Total Revenue = ฿1,050`, and `Occupancy Rate = 3 / (9 × 14) × 100 = 2.38%`. Actual: Exact match (**`1`**, **`3 hrs`**, **`฿1,050`**, **`2.38%`**, `Online Bookings: 1 (100%)`, and `Peak-Hour Distribution` across `14:00–17:00`).
- **Tested Version:** `v0.3.0-final` (`32b75c0`)

![Figure A.6 — Staff Analytics & Reports](../screenshots/final-release/06_gcp_staff_analytics_f13.png)

---

### Figure A.9 — Customer Self-Registration & Sign-In Modal (`F-01`, `F-11`, `FR-12`, `AC-12`)
- **Role:** Anonymous / New Customer | **Tested Version:** `v0.3.0-final` (`32b75c0`, `singslot-00010-229`)
- **Description:** Clicking **Register** opens the `Create Customer Account` tab directly (`POST /api/auth/register`, enforcing `role = CUSTOMER` and `bcrypt >= 10` rounds) with password visibility toggle (`Eye`/`EyeOff`) and clean modal reset on dismiss (`F-14` polish).

![Figure A.9 — Customer Self-Registration Modal](../screenshots/final-release/10_gcp_register_modal_f11.png)

---

### Figure A.10 — Room Fleet Catalog with Flat Hourly Pricing (`F-02`, `FR-02`, `BR-12`, `AC-02`)
- **Role:** Public / Customer | **Tested Version:** `v0.3.0-final` (`32b75c0`, `singslot-00010-229`)
- **Description:** Displays all 9 active suites across Small (`S01`–`S03`, 4 pax, `฿200/hr`), Medium (`M01`–`M03`, 8 pax, `฿350/hr`), and Large (`L01`–`L03`, 12 pax, `฿500/hr`) tiers inside `<AppLayout>` / `<GlassCard>`.

![Figure A.10 — Room Fleet Catalog](../screenshots/final-release/11_gcp_room_catalog_f02.png)

---

### Figure A.11 — Server-Calculated 14-Slot Live Availability Matrix (`F-03`, `FR-03`, `BR-03`, `BR-04`, `AC-03`)
- **Role:** Public / Customer | **Tested Version:** `v0.3.0-final` (`32b75c0`, `singslot-00010-229`)
- **Description:** Displays 14 discrete hourly slots (`10:00`–`24:00 ICT`) per room, dynamically marking elapsed/cutoff slots (`10:00`, `11:00`) as `Closed` and open slots as `Open` from `GET /api/availability`.

![Figure A.11 — Live Room Schedule Availability Matrix](../screenshots/final-release/12_gcp_availability_matrix_f03.png)

---

### Figure A.12 — Staff Walk-in Booking Counter (`F-07`, `FR-07`, `AC-07`)
- **Role:** `STAFF` (`staff@singslot.local`) | **Tested Version:** `v0.3.0-final` (`32b75c0`, `singslot-00010-229`)
- **Description:** On-premise cashier counter (`POST /api/bookings/walk-in`) supporting 1–5 hour walk-in bookings (`!isPast` only, exempt from online-only 60m cutoff & Peak cap) with live server-aligned fare preview (`฿400 = 2h × ฿200`).

![Figure A.12 — Staff Walk-in Booking Counter](../screenshots/final-release/13_gcp_staff_walkin_f07.png)

---

### Figure A.13 — Staff Room Maintenance & Blockout Panel (`F-09`, `FR-08`, `BR-10`, `AC-08`)
- **Role:** `STAFF` (`staff@singslot.local`) | **Tested Version:** `v0.3.0-final` (`32b75c0`, `singslot-00010-229`)
- **Description:** Staff maintenance blockout interface (`POST /api/room-blocks`) allowing slot blockouts while automatically protecting confirmed bookings (`409 BLOCK_CONFLICT` per `BR-10`).

![Figure A.13 — Staff Maintenance & Blockout Panel](../screenshots/final-release/14_gcp_staff_maintenance_blocks_f09.png)

---

## A.3 Live Backend API Security, Ownership, Rule Rejection & CORS Evidence (`v0.3.0-final`)

To prove real backend enforcement beyond UI controls (per Final Delivery §3.1 & §4.2), live HTTP checks were executed against `https://singslot-4o7kwmd5ma-as.a.run.app` (`v0.3.0-final`, `32b75c0`) on `2026-12-11` (all credentials and JWT tokens redacted):

| # | Security / Rule Check | Endpoint & Caller | Expected | Actual Live GCP Result | Verdict |
| :-: | :--- | :--- | :---: | :--- | :---: |
| **1** | **Database Readiness (`NFR-05`)** | `GET /api/ready` (Anonymous) | `200` | `HTTP 200` `{"status":"ready","db":"connected"}` | **PASS** |
| **2** | **Unauthenticated Guard (`NFR-02`, `AC-01b`)** | `GET /api/bookings/my` (No Token) | `401` | `HTTP 401` `{"success":false,"error":{"code":"UNAUTHENTICATED","message":"Authentication required"}}` | **PASS** |
| **3** | **Persisted Data Retrieval (`F-05`)** | `GET /api/bookings/my` (`customer1`) | `200` | Retrieved persisted booking ID for `BK-20261220-WC5A` (`YES`) | **PASS** |
| **4** | **Forbidden Role — Sprint 3 `F-12` (`BR-08`, `AC-13`)** | `POST /api/rooms` (`customer1` token) | `403` | `HTTP 403` `{"success":false,"error":{"code":"FORBIDDEN","message":"Access denied: insufficient permissions"}}` | **PASS** |
| **5** | **Forbidden Role — Sprint 3 `F-13` (`BR-08`, `AC-14`)** | `GET /api/reports/summary` (`customer1` token) | `403` | `HTTP 403` `{"success":false,"error":{"code":"FORBIDDEN","message":"Access denied: insufficient permissions"}}` | **PASS** |
| **6** | **Cross-Customer Ownership (`BR-07`, `AC-05b`)** | `GET /api/bookings/:id` (`customer2` reading `customer1`'s `BK-20261220-WC5A`) | `403` | `HTTP 403` `{"success":false,"error":{"code":"FORBIDDEN","message":"You are not authorized to view this booking."}}` | **PASS** |
| **7** | **Backend Rule Rejection (`BR-01`, `AC-04h`)** | `POST /api/bookings/online` (`customer1`, slot `8`, `4 hrs`) | `400` | `HTTP 400` `{"success":false,"error":{"code":"PEAK_DURATION_EXCEEDED","message":"Online bookings overlapping Peak Hours (18:00 - 22:00) are limited to 3 hours maximum."}}` | **PASS** |
| **8** | **CORS Allowlist Hardening (`TD-01`, `AC-14-POLISH`)** | `GET /api/health` (`Origin: https://evil-untrusted.example`) | `403` | `HTTP 403` `{"success":false,"error":{"code":"CORS_ORIGIN_NOT_ALLOWED","message":"Origin is not allowed by CORS policy."}}` | **PASS** |

![Figure A.7 — Live GCP Readiness, 401 Unauthenticated, and 403 CORS Rejection](../screenshots/final-release/07_gcp_api_ready_401_cors403.png)

![Figure A.8 — Live GCP 403 Role Protection (F-12/F-13), 403 Cross-Customer Ownership (BR-07), and 400 Peak-Hour Rejection (BR-01)](../screenshots/final-release/08_gcp_api_403_rbac_ownership_br01.png)
