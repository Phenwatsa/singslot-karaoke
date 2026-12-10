# Part E — Demonstration Video Script & Metadata Template (10 Points | Target ≤ 4 Minutes)

**Assessed Release:** `v0.3.0-final` (`main` commit `32b75c0`)  
**Live Deployed URL:** `https://singslot-4o7kwmd5ma-as.a.run.app`  
**Presenters:** Penwatsa Saengyenpan (`@Phenwatsa`) & Phirada Lekpaeng (`@lephirada`) — *presenting together*  
**YouTube Access:** Unlisted *(Anyone with the link can view)*  

---

## E.1 PDF Part E Metadata Block (Fill After YouTube Upload)
- **Video Title:** `SingSlot — CPE 334 Final Integrated Product Demonstration (v0.3.0-final)`
- **YouTube Link:** `<PASTE_UNLISTED_YOUTUBE_URL_HERE>`
- **Assessed Release:** `v0.3.0-final` (`main` commit `32b75c0`, Cloud Run `https://singslot-4o7kwmd5ma-as.a.run.app`)
- **Duration:** `~3:45` *(strictly under the 4-minute maximum in Rubric §3.5)*

### Timestamp Index (Update Exact Timestamps After Recording)
| Timestamp | Segment | Presenter(s) | Demonstrated Content |
| :---: | :--- | :---: | :--- |
| `0:00 – 0:30` | **1. Introduction** | Both | Team intro, SingSlot theme (Topic 1: Appointment & Scheduling), live GCP URL & `v0.3.0-final` release. |
| `0:30 – 1:45` | **2A. Customer Journey, Persistence & Rule Rejection** | `@Phenwatsa` | Sign In / Self-Registration (`F-01`, `F-11`), Room Catalog & 14-slot Availability (`F-02`, `F-03`), Online Booking with server-calculated fare (`F-04`), Page Reload persistence in `My Reservations` (`F-05`), and Peak-Hour 3h cap / conflict rejection (`BR-01`, `BR-02`). |
| `1:45 – 3:10` | **2B. Staff Operations, Room CRUD & Analytics** | `@lephirada` | Staff `Master Schedule` showing the persisted customer booking (`F-06`, `F-10`), `Walk-in Counter` & `Maintenance Blocks` (`F-07`, `F-09`), `Room Management CRUD` (`F-12`), and live `Occupancy & Revenue Analytics` (`F-13`) recalculating from persisted data. |
| `3:10 – 3:45` | **3. Closing & Known Limitations** | Both | Summary of 100% baseline completion (`F-01`–`F-14`, `TD-01` CORS hardening, `148/148` tests) and honest known limitations (synthetic accounts, no payment gateway, single-region course-budget Cloud Run). |

---

## E.2 Recording Checklist
- [ ] Both students appear on camera / presenting together (not working separately on a video call).
- [ ] Live browser URL `https://singslot-4o7kwmd5ma-as.a.run.app` is clearly visible.
- [ ] Shows real program execution: booking creation, page reload persistence, at least one rejected business rule, and Staff analytics/CRUD.
- [ ] Total length ≤ 4:00 minutes; audio is clear; YouTube visibility set to **Unlisted**.
