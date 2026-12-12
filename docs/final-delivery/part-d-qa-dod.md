# Part D — Final QA and Product Definition of Done (20 Points)

**Assessed Final Release:** `v0.3.0-final` (`main` commit `32b75c0`, Release PR #66)  
**Deployed Live URL:** `https://singslot-4o7kwmd5ma-as.a.run.app`  

---

## D.1 Final Build, Automated Regression & CI Output (`32b75c0`)

All builds, typechecks, and automated regression suites were executed serially (`--runInBand`, M1 8GB RAM safe) and verified on GitHub Actions `CI & Docker Build` against the final release:

```text
# Commands Executed (Final Release Commit: 32b75c0 / v0.3.0-final)
cd server && npm run build               # tsc -> 0 errors (PASS)
cd client && npm run build               # tsc -b && vite build -> 0 errors (PASS)
cd client && npm test                    # 12 passed, 0 failed, 0 skipped (PASS)
cd server && npm test -- --runInBand     # 16/16 suites, 136 passed, 0 failed, 0 skipped (PASS)

# Combined Automated Verification Summary
Total Test Suites: 16 server suites + 1 client structural suite = 17/17 PASSED
Total Test Cases:  136 server + 12 client = 148 PASSED, 0 FAILED, 0 SKIPPED (100% Pass Rate)
CI Workflow:       GitHub Actions "CI & Docker Build" (Typecheck, Tests, Builds, Production Docker Image) -> SUCCESS
```

---

## D.2 Two Embedded Automated Test Excerpts (Actual Code & Results)

### Excerpt 1 — Domain & Cross-Feature Business Rule (`TEST-14`, `server/tests/sprint3-reports.test.ts`)
Verifies cross-feature aggregation over `ONLINE` and `WALK_IN` `CONFIRMED` bookings while excluding `CANCELLED` bookings and checking exact occupancy rate and per-room revenue math:

```ts
it('TEST-14 (Calculations): returns exact summary metrics, channel breakdown, peakSlots, and byRoom while excluding CANCELLED bookings', async () => {
  const res = await request(app)
    .get(`/api/reports/summary?startDate=${reportDate}&endDate=${reportDate}`)
    .set('Authorization', `Bearer ${staffToken}`);

  expect(res.status).toBe(200);
  const { summary } = res.body;
  expect(summary.totalConfirmedBookings).toBe(2);
  expect(summary.totalBookedHours).toBe(5);
  expect(summary.totalRevenue).toBe(1450);          // 2h*200 (S01) + 3h*350 (M01); CANCELLED excluded
  expect(summary.occupancyRatePercent).toBe(3.97);  // 5 / (9 rooms * 14 slots) * 100
  expect(summary.byChannel).toEqual({ ONLINE: 1, WALK_IN: 1 });
  expect(summary.peakSlots.find((s: { slotIndex: number }) => s.slotIndex === 8)).toBeUndefined();
});
```
- **Execution Result (`--runInBand`, `v0.3.0-final`):** `PASS tests/sprint3-reports.test.ts` — `4/4 passed` (`13 ms`).

### Excerpt 2 — Backend Access Restriction (`TEST-13`, `server/tests/sprint3-rooms.test.ts`)
Verifies unauthenticated (`401`) and `CUSTOMER` (`403 FORBIDDEN`) rejection across all Sprint 3 Room Management mutation endpoints (`POST`, `PATCH`, `DELETE /api/rooms`):

```ts
it('TEST-13: rejects unauthenticated (401) and CUSTOMER (403) requests on POST, PATCH, and DELETE /api/rooms', async () => {
  const seededRoom = await prisma.room.findUnique({ where: { roomNumber: 'S01' } });
  const targetId = seededRoom!.id;

  expect((await request(app).post('/api/rooms').send({ roomNumber: `U${uniqueCode}`, type: 'SMALL', capacity: 4, hourlyRate: 250 })).status).toBe(401);
  expect((await request(app).patch(`/api/rooms/${targetId}`).send({ hourlyRate: 250 })).status).toBe(401);
  expect((await request(app).delete(`/api/rooms/${targetId}`)).status).toBe(401);

  const custPost = await request(app).post('/api/rooms').set('Authorization', `Bearer ${customerToken}`)
    .send({ roomNumber: `C${uniqueCode}`, type: 'SMALL', capacity: 4, hourlyRate: 250 });
  expect(custPost.status).toBe(403);
  expect(custPost.body.error.code).toBe('FORBIDDEN');

  expect((await request(app).patch(`/api/rooms/${targetId}`).set('Authorization', `Bearer ${customerToken}`).send({ hourlyRate: 250 })).status).toBe(403);
  expect((await request(app).delete(`/api/rooms/${targetId}`).set('Authorization', `Bearer ${customerToken}`)).status).toBe(403);
});
```
- **Execution Result (`--runInBand`, `v0.3.0-final`):** `PASS tests/sprint3-rooms.test.ts` — `4/4 passed` (`40 ms`).

---

## D.3 Independent UAT & Re-Test Records

### Lab 6 Independent UAT Baseline (Reused & Preserved)
- **Independent Testing Team:** Whatsss Team (`@Pilaiwan3492` & `@Apichaya251400`)
- **Accepted Release:** `f3eb92d4` (Cloud Run `singslot-00005-26q`, `2026-11-22`) — All Sprint 1 UAT journeys (`UAT-01`–`UAT-05`) and all Critical/High defects (`DEF-SS-01`–`DEF-SS-03`) verified **PASS & Accepted** (`docs/labs/lab-06/resolution-retest.md`).

### Final Release (`v0.3.0-final`) Independent UAT Re-Test Table
- **Test Environment:** Google Cloud Platform (GCP) — Cloud Run (`https://singslot-4o7kwmd5ma-as.a.run.app/`, revision `singslot-00010-229`)
- **Independent UAT Tester:** **Pilaiwan Churdchu** (`@Pilaiwan3492`, `https://github.com/Pilaiwan3492`)
- **Testing Date:** `12 December 2026`

| **UAT Case ID** | **Journey / Affected Scope** | **Tester (Independent)** | **Expected Result** | **Actual Result** | **Version** |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **UAT-01..05** | Sprint 1 Regression (Room Catalog, Availability Matrix, Room Booking, Booking Persistence, Peak Hour Limit, Staff Master Schedule) | Pilaiwan Churdchu (`@Pilaiwan3492`, `2026-12-12`) | Zero regressions; `totalPrice` & 60m/Peak rules enforced | **PASS (6/6):** Room Catalog, Availability Matrix, Room Booking, Booking Persistence, Peak Hour Limit, Staff Master Schedule all passed live on Cloud Run. | `v0.3.0-final` (`32b75c0`, `singslot-00010-229`) |
| **UAT-06** | Sprint 2 Operations (Walk-in `F-07`, 24h Cancel/Reschedule `F-08`, RoomBlock `F-09`, Search & Detail `F-10`) | Pilaiwan Churdchu (`@Pilaiwan3492`, `2026-12-12`) | Walk-in succeeds; `<24h` cancel/reschedule enforced; maintenance block on booked slot rejected (`409`); search/detail accurate | **PASS (7/7):** Walk-in Counter, Maintenance Block on Available Slots, Maintenance Conflict Prevention, Search and Filter, Booking Detail, Booking Cancellation, Booking Rescheduling all passed live on Cloud Run. | `v0.3.0-final` (`32b75c0`, `singslot-00010-229`) |
| **UAT-07** | Sprint 3 Final Features (`F-11` Customer Registration & New Login, `F-12` Room Management Add/Edit/Deactivate & Deactivated Visibility, `F-13` Analytics & Reports) | Pilaiwan Churdchu (`@Pilaiwan3492`, `2026-12-12`) | Register creates `CUSTOMER` & logs in; room CRUD works & deactivated room hidden from availability; Analytics matches confirmed bookings | **PASS (7/7):** Customer Registration, Login with Newly Registered Account, Room Management, Add/Edit Room, Room Deactivation, Deactivated Room Visibility, Analytics & Reports all passed live on Cloud Run. | `v0.3.0-final` (`32b75c0`, `singslot-00010-229`) |

**Overall Independent UAT Summary (`v0.3.0-final` / `singslot-00010-229`, `12 December 2026`):**
- **Total:** **20 / 20 PASS** (`Sprint 1: 6/6`, `Sprint 2: 7/7`, `Sprint 3: 7/7`), `0 FAIL`, `0 BLOCKED`, `0 Not Tested`.
- **Acceptance Decision:** **ACCEPTED** — Signed off by **Pilaiwan Churdchu** (`@Pilaiwan3492`, `https://github.com/Pilaiwan3492`).
- **Full Case-by-Case Independent UAT Record:** Archived in [`docs/final-delivery/uat-retest-v0.3.0-final.md`](./uat-retest-v0.3.0-final.md) (all 20 test items assigned unique IDs: `UAT-01`, `UAT-02`, `UAT-03a`, `UAT-03b`, `UAT-04`, `UAT-05`, `UAT-06a`–`UAT-06g`, and `UAT-07a`–`UAT-07g`).

---

## D.4 Final Defect & Technical Debt Register

### Defect Register (0 Open Blockers)
| **Defect ID** | **Severity** | **Affected Behavior** | **Status** | **Fix & Re-Test Version** |
| :---: | :---: | :--- | :---: | :--- |
| **DEF-SS-01** | Critical (P0) | TOCTOU race between `BookingSlot` and `RoomBlock` | **RESOLVED / CLOSED** | `f3eb92d4` (PR #39/#40, re-tested `singslot-00005-26q`, passing on `v0.3.0-final`) |
| **DEF-SS-02** | High (P1) | Zombie `BookingSlot` lockout after `CANCELLED` status | **RESOLVED / CLOSED** | `f3eb92d4` (PR #39/#40, verified in `lab6-defects.test.ts` & `sprint2.test.ts`) |
| **DEF-SS-03** | High (P1) | Unhandled Prisma `P2002` crash on `bookingCode` collision | **RESOLVED / CLOSED** | `f3eb92d4` (PR #39/#40, bounded `MAX_CODE_RETRIES = 5`) |
| **PR Review Findings** | Medium (P2) | `BookingModal` 60m cutoff (PR #50), Sprint 2 tx re-checks (PR #52), Contract 11 `PATCH type` removal (PR #63), same-origin CORS test & UI evidence (PR #65) | **RESOLVED PRE-MERGE** | `a32592c`, `de9b8fa`, `064e8fb`, `1838e94`, `3791a55` (`v0.3.0-final`) |

### Technical Debt Register (Distinct from Unfinished Features — 0 Unfinished Required Features)
| **Debt ID** | **Area** | **Priority** | **Description & Impact** | **Status & Next Action** |
| :---: | :--- | :---: | :--- | :--- |
| **TD-01** *(DEF-SS-04 4B)* | Security / CORS | P3 (Medium) | Legacy wildcard `app.use(cors())` | **RESOLVED in `v0.3.0-final`** (PR #65): Replaced with env-driven `CORS_ORIGIN` allowlist (`server/src/config/cors.ts`, `TEST-14-POLISH` 6/6, live GCP `403` verified). |
| **TD-02** | Dev Dependencies | P3 (Low) | Transitive `npm audit` advisories in dev-only packages (`jest`/`vite`); zero runtime impact (excluded from production Docker stage). | **Open (Non-Blocking):** Upgrade major devDependencies lockfile in a future maintenance cycle. |
| **TD-03** | Session Lifecycle | P4 (Low) | Stateless 8-hour JWT without server-side revocation blocklist; logout clears client storage only. | **Open (Accepted for Course Scope):** Add Redis/PostgreSQL token revocation table if moving beyond demo scope. |

---

## D.5 Product Definition of Done (DoD) Review

| **DoD Dimension** | **Evidence on `v0.3.0-final` (`32b75c0`)** | **Status** |
| :--- | :--- | :---: |
| **1. Required Behavior** | All `14/14` baseline features (`F-01`–`F-14`), `14/14` FRs, and `12/12` BRs are implemented and verified through automated tests (`148/148`) and live GCP checks as applicable; all `5/5` NFRs are verified through their specified automated, infrastructure, and deployment verification methods. | **MET** |
| **2. Automated Tests & Regression** | `148/148` automated tests (`136` server + `12` client) passing 100% under `--runInBand`; `0` disabled/skipped tests; `0` TS/build errors. | **MET** |
| **3. Peer Review & Integration** | Every PR into `sprint-1-staging` and `main` peer-reviewed with zero self-approvals; full audit trail in `docs/sprints/sprint-{1,2,3}/reviewer.md`. | **MET** |
| **4. Independent Acceptance** | Lab 6 UAT signed off by Whatsss Team; `v0.3.0-final` (`singslot-00010-229`) independent re-test by **Pilaiwan Churdchu (`@Pilaiwan3492`, `2026-12-12`)** passed **20/20** (`Sprint 1: 6/6`, `Sprint 2: 7/7`, `Sprint 3: 7/7`, `0 FAIL`) — **ACCEPTED**. | **MET** |
| **5. Deployment & Durability** | Deployed via `.github/workflows/deploy.yml` (`Deploy demo #8`, Success `4m 40s`) to Cloud Run revision **`singslot-00010-229`** (`sha256:61422f66...`, Smoke Tests PASS); historical records across `singslot-00005-26q` -> `singslot-00007-vd5` -> `singslot-00010-229` persist intact in Cloud SQL. | **MET** |
| **6. Documentation & Config** | `srs.md`, `features.md`, `system-sds.md`, `traceability.md` (`v1.5.0`), `README.md`, and synthetic `.env.example` files aligned with zero real secrets. | **MET** |

---

## D.6 GCP Deployment, Durability Proof & Reproducible Setup Summary

### Deployment & Durability Verification (`v0.3.0-final`)
- **Live URL:** `https://singslot-4o7kwmd5ma-as.a.run.app` | **Release:** `v0.3.0-final` (`main` commit `32b75c005817e640617c68f037b9406b69f3ec7a`, Release PR #66)
- **Delivery Pipeline Run:** GitHub Actions `Deploy demo #8` (`test / test-and-docker` `2m 1s` PASS -> `deploy` `2m 29s` PASS, total `4m 40s`)
- **Immutable Image Digest:** `sha256:61422f660ad25d54afafce9dd347b628dd8dcc7bfbd1bbed26258ac714ace1a4`
- **Active Cloud Run Revision:** **`singslot-00010-229`** (100% traffic)
- **Automated Post-Deployment Smoke Tests:** `Passed (Health, Readiness/DB, Static HTML, 9 Seeded Rooms)` plus live `/api/ready` `200`, booking `BK-20261220-WC5A`, and live `401`/`403`/`400` security checks (Part A §A.3).
- **Durability Across Redeployment / Revision Rollout (Before -> Redeploy -> After Evidence Chain):**

| Stage | Date (UTC/ICT) | Cloud Run Revision & Commit | Action / Persisted Booking Code | Verifiable Evidence |
| :---: | :---: | :--- | :--- | :--- |
| **1. Before (Create on Old Revision)** | `2026-11-22` | `singslot-00005-26q` (`f3eb92d4`, Lab 6) | Created reservation **`BK-20261122-LB00`** (`S01`, `10:00–12:00`, `2 Guests`, `฿400`) in Cloud SQL PostgreSQL. | `docs/labs/lab-06/resolution-retest.md` |
| **2. Intermediate Redeploy** | `2026-11-26` | `singslot-00007-vd5` (`6d0f23c`, Sprint 2) | Service redeployed to new container image; created reservation **`BK-20261220-HQL6`** (`M01`, `12:00–14:00`, `4 Guests`, `฿700`, later `CANCELLED`). | Cloud SQL history retained across rollout |
| **3. Final Redeploy (New Container)** | `2026-12-11` | **`singslot-00010-229`** (`32b75c0`, `v0.3.0-final`) | GitHub Actions `Deploy demo #8` (`4m 40s`) built immutable image `sha256:61422f66...`, ran `singslot-migrate`, replaced container revision, and passed smoke tests. | **Figure D.1** (`docs/screenshots/final-release/09_gcp_deploy_summary_00010_229.png`) |
| **4. After (Read Back on New Revision)** | `2026-12-11` | **`singslot-00010-229`** (`32b75c0`, `v0.3.0-final`) | After browser reload and `GET /api/bookings/my` on `singslot-00010-229`, **both historical records (`BK-20261122-LB00` and `BK-20261220-HQL6`) were retrieved intact** alongside newly created **`BK-20261220-WC5A`** (`M03`, `14:00–17:00`, `฿1,050`). | **Figure A.2** (`docs/screenshots/final-release/02_gcp_my_bookings_persistence.png`) & **Part A §A.3 Check #3** |

![Figure D.1 — GitHub Actions Deploy demo #8 Summary (Cloud Run Revision singslot-00010-229)](../screenshots/final-release/09_gcp_deploy_summary_00010_229.png)

### Reproducible Setup & Deployment Summary (Zero Real Secrets)
- **Prerequisites:** Node.js `v20+`, npm `v10+`, PostgreSQL `16` (or Docker Compose).
- **Environment Variable Names (Synthetic Examples Only — see `.env.example` & `server/.env.example`):**
  - `PORT=5001` (`8080` in container/Cloud Run), `NODE_ENV=development`
  - `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/singslot_dev?schema=public`
  - `JWT_SECRET=replace_with_openssl_rand_base64_32`
  - `STAFF_PASSWORD=replace_with_demo_staff_password`, `CUSTOMER_PASSWORD=replace_with_demo_customer_password`
  - `CORS_ORIGIN=http://localhost:3000,http://localhost:5173,http://localhost:8080`
- **Local Build, Migration, Seed & Test Commands:**
  ```bash
  npm install
  npm run prisma:migrate     # Applies all Prisma migrations including BR-12 pricing backfill
  npm run prisma:seed        # Idempotently seeds 3 synthetic demo accounts & 9 rooms
  npm run typecheck && npm run build
  npm test                   # Runs 136 server (--runInBand) + 12 client = 148 tests
  ```
- **Container & Cloud Run Deployment:** `docker compose up --build` (runs `db` -> `migrate` -> unified `app` on port `8080`); production deployments trigger automatically on merge to `main` via `.github/workflows/deploy.yml` (Artifact Registry immutable digest -> `singslot-migrate` Cloud Run Job -> Cloud Run rollout -> `deploy/smoke_test.py`).
