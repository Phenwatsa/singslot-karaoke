# Independent UAT Re-test Record — SingSlot `v0.3.0-final`

**Test Environment:** Google Cloud Platform (GCP) — Cloud Run  
**Application Version:** `v0.3.0-final` (`main` commit `32b75c0`, Release PR #66)  
**Cloud Run Revision:** `singslot-00010-229`  
**Application URL:** `https://singslot-4o7kwmd5ma-as.a.run.app/`  
**Testing Date:** `12 December 2026`

---

## 1. Independent UAT Tester / Reviewer Information

- **Tester Name:** Pilaiwan Churdchu
- **GitHub Username:** `@Pilaiwan3492`
- **GitHub Profile:** https://github.com/Pilaiwan3492
- **Affiliation / Independence:** Independent UAT Tester (Whatsss Team — external to the SingSlot development pair `@Phenwatsa` and `@lephirada`; same independent partner who performed Lab 6 UAT in `docs/labs/lab-06/resolution-retest.md`).

---

## 2. Case-by-Case Execution Results (`UAT-01` – `UAT-07`)

### Sprint 1 — Regression Testing (`UAT-01` – `UAT-05`) — **PASS (6/6)**

| # | Mapped UAT ID | Test Item | Target Scope | Result |
| :-: | :---: | :--- | :--- | :---: |
| 1 | `UAT-01` | Room Catalog | `F-02`, `FR-02`, `BR-12` (9 suites + flat hourly rates) | **PASS** |
| 2 | `UAT-02` | Availability Matrix | `F-03`, `FR-03`, `BR-03`, `BR-04` (14 slots, cutoff/past) | **PASS** |
| 3 | `UAT-03a` | Room Booking | `F-04`, `FR-04`, `BR-01`–`BR-06`, `BR-12` (online booking + fare) | **PASS** |
| 4 | `UAT-04` | Booking Persistence | `F-05`, `FR-05`, `BR-07` (My Bookings reload persistence) | **PASS** |
| 5 | `UAT-03b` | Peak Hour Limit | `F-04`, `BR-01` (Peak 18:00–22:00 max 3h cap) | **PASS** |
| 6 | `UAT-05` | Staff Master Schedule | `F-06`, `FR-06`, `BR-08` (9-room global schedule) | **PASS** |

### Sprint 2 — Operations Testing (`UAT-06`) — **PASS (7/7)**

| # | Mapped UAT ID | Test Item | Target Scope | Result |
| :-: | :---: | :--- | :--- | :---: |
| 7 | `UAT-06a` | Walk-in Counter | `F-07`, `FR-07` (Staff on-premise walk-in booking) | **PASS** |
| 8 | `UAT-06b` | Maintenance Block on Available Slots | `F-09`, `FR-08` (Create/remove `RoomBlock` on open slots) | **PASS** |
| 9 | `UAT-06c` | Maintenance Conflict Prevention | `F-09`, `BR-10` (Reject block overlapping `CONFIRMED` booking) | **PASS** |
| 10 | `UAT-06d` | Search and Filter | `F-10`, `FR-11` (Multi-criteria Staff booking search/filter) | **PASS** |
| 11 | `UAT-06e` | Booking Detail | `F-05`, `FR-05` (Booking detail inspection & breakdown) | **PASS** |
| 12 | `UAT-06f` | Booking Cancellation | `F-08`, `FR-09`, `BR-09` (24h policy & slot release) | **PASS** |
| 13 | `UAT-06g` | Booking Rescheduling | `F-08`, `FR-10`, `BR-09`, `BR-11` (24h policy & atomic slot swap) | **PASS** |

### Sprint 3 — Final Features Testing (`UAT-07`) — **PASS (7/7)**

| # | Mapped UAT ID | Test Item | Target Scope | Result |
| :-: | :---: | :--- | :--- | :---: |
| 14 | `UAT-07a` | Customer Registration | `F-11`, `FR-12`, `NFR-01` (Public self-registration) | **PASS** |
| 15 | `UAT-07b` | Login with Newly Registered Account | `F-01`, `F-11` (Authenticate newly registered `CUSTOMER`) | **PASS** |
| 16 | `UAT-07c` | Room Management | `F-12`, `FR-13`, `BR-08` (Staff Room Management table) | **PASS** |
| 17 | `UAT-07d` | Add / Edit Room | `F-12`, `FR-13` (Create room & update capacity/rate/description) | **PASS** |
| 18 | `UAT-07e` | Room Deactivation | `F-12`, `FR-13` (Soft-deactivate room `isActive = false`) | **PASS** |
| 19 | `UAT-07f` | Deactivated Room Visibility | `F-12`, `F-03` (Deactivated room excluded from availability) | **PASS** |
| 20 | `UAT-07g` | Analytics & Reports | `F-13`, `FR-14` (Occupancy rate, revenue, channel, peak hours) | **PASS** |

---

## 3. Overall Test Summary

| Category | PASS | FAIL | BLOCKED | Not Tested |
| :--- | ---: | ---: | ---: | ---: |
| Sprint 1 | 6 | 0 | 0 | 0 |
| Sprint 2 | 7 | 0 | 0 | 0 |
| Sprint 3 | 7 | 0 | 0 | 0 |
| **Total** | **20** | **0** | **0** | **0** |

**Additional Notes:** None reported.

---

## 4. Acceptance Decision: **ACCEPTED**

Based on the reported Independent UAT Re-test results, all 20 test items across Sprint 1, Sprint 2, and Sprint 3 passed. No failed, blocked, or untested items were reported.

Therefore, **SingSlot `v0.3.0-final` (`singslot-00010-229`)** is **ACCEPTED**.

- **Tester:** Pilaiwan Churdchu
- **GitHub:** `@Pilaiwan3492` (https://github.com/Pilaiwan3492)
- **Testing Date:** `12 December 2026`
