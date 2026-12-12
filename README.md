# SingSlot — Karaoke Room Reservation & Management System

> **Course:** CPE 334 Introduction to Software Engineering in the Age of AI Agents  
> **Topic 1:** Appointment and Scheduling System  
> **Team:** 2 Students (@Phenwatsa & @lephirada)  
> **Final Release:** **`v0.3.0-final`** (`main` commit `32b75c0`, Release PR #66, Cloud Run revision `singslot-00010-229`)  
> **Live GCP Cloud Run URL:** https://singslot-4o7kwmd5ma-as.a.run.app  
> **Final Demonstration Video (Unlisted, 03:56):** https://www.youtube.com/watch?v=Ewls1hVrtZ0  
> **Verification Status:** `14/14` Features (`F-01`–`F-14`) & `TD-01` Complete | `148/148` Automated Tests PASS (`--runInBand`) | Independent UAT **`20/20` PASS — ACCEPTED** (`@Pilaiwan3492`, `2026-12-12`) | Product DoD `6/6` MET  

---

## 🎤 About SingSlot

SingSlot is a full-stack web reservation platform tailored for a single-venue private karaoke establishment. It features categorized room capacity tiers (Small ฿200/hr, Medium ฿350/hr, Large ฿500/hr) operating daily between **10:00 and 24:00 ICT (UTC+7)** partitioned into **14 discrete 1-hour slots (indexed 0 to 13)**. The system provides online bookings with operational guards (60-minute cutoff, Peak-Hour 3-hour cap, 6-hour daily customer quota, server-authoritative pricing), walk-in cashier bookings, cancellations/rescheduling, room maintenance blocks, and staff master schedule search over a unified PostgreSQL database with zero-conflict concurrency guarantees.

---

## 📚 Project Documentation

All formal software engineering specifications and sprint artifacts are maintained under the [`docs/`](./docs/) directory (`v1.5.0` — `v0.3.0-final`):

- [**Software Requirements Specification (SRS)**](./docs/system-specifications/srs.md): Product scope, actors, `FR-01`–`FR-14`, `BR-01`–`BR-12` (including Lab 7 rules), and `NFR-01`–`NFR-05` (`v1.5.0`).
- [**Feature Catalog**](./docs/system-specifications/features.md): Complete baseline features `F-01` through `F-14` across Sprints 1–3 (all implemented and released in `v0.3.0-final`).
- [**Requirements Traceability Matrix**](./docs/system-specifications/traceability.md): End-to-end traceability mapping requirements to actual test files and results across 16 server test suites (`136` tests) and 12 client smoke tests (`148/148` total).
- [**System-Level Design Specification (SDS)**](./docs/system-specifications/system-sds.md): Decoupled architecture, ERD, database constraints, `users` → `rooms` pessimistic locking strategy, CORS allowlist (`TD-01`), API/RBAC matrix, and Cloud Run deployment design (`v1.5.0`).
- [**Three-Sprint Development Plan**](./docs/sprints/plan.md): 3-sprint roadmap and milestone plan.
- [**Sprint Engineering Contracts**](./docs/sprints/sprint-1/contracts.md): [Sprint 1](./docs/sprints/sprint-1/contracts.md), [Sprint 2](./docs/sprints/sprint-2/contracts.md), [Sprint 3](./docs/sprints/sprint-3/contracts.md), and [Sprint 3 Remaining Work](./docs/sprints/sprint-3/remaining-work.md).
- [**Final Project Delivery Package (Parts A–E & UAT)**](./docs/final-delivery/part-a-working-product.md): [Part A — Working Product](./docs/final-delivery/part-a-working-product.md), [Part B — Process Evidence](./docs/final-delivery/part-b-process-evidence.md), [Part C — Traceability](./docs/final-delivery/part-c-traceability.md), [Part D — QA & Product DoD](./docs/final-delivery/part-d-qa-dod.md), [Part E — Demo Video](./docs/final-delivery/part-e-video-script.md), and [Independent UAT Re-test Record (`20/20` ACCEPTED)](./docs/final-delivery/uat-retest-v0.3.0-final.md).
- [**Peer Review Audit Logs**](./docs/sprints/sprint-3/reviewer.md): [Sprint 1](./docs/sprints/sprint-1/reviewer.md), [Sprint 2](./docs/sprints/sprint-2/reviewer.md), [Sprint 3 & Final Delivery (PRs #54–#67)](./docs/sprints/sprint-3/reviewer.md), and [Lab 7](./docs/labs/lab-07/reviewer.md).
- [**Team & Agent Working Rules**](./AGENTS.md): Hardware memory guards (M1 8GB RAM), Git protocols, TDD rules, and UI layout conventions.
- [**AI Usage & Governance Logs**](./docs/ai-use.md): Representative prompt disclosures across Sprints 1–3 and Labs 5–7.

---

## 🛠 Tech Stack (M1 8GB RAM Optimized)

- **Frontend:** React (Vite) + TypeScript + Tailwind CSS + Lucide Icons (<100MB RAM)
- **Backend:** Node.js + Express.js (TypeScript) + RESTful JSON API (<80MB RAM)
- **Persistence:** PostgreSQL via Prisma ORM (Composite Unique Constraints & Pessimistic Row Locking)
- **Testing:** Supertest + Jest (Server API baseline & static contract checks) & Node Native Test Runner (Client layout structural smoke tests) with `--runInBand`

---

## 🚀 Reproducible Setup & Fresh Clone Guide

Follow these verified steps to clone, configure, migrate, and execute the application locally from scratch:

### 1. Prerequisites
- **Node.js:** v20.x or later (`node -v`)
- **npm:** v10.x or later (`npm -v`)
- **PostgreSQL:** Running locally on port `5432`

### 2. Clone Repository & Install Dependencies
```bash
git clone https://github.com/Phenwatsa/singslot-karaoke.git
cd singslot-karaoke

# Install dependencies across all npm workspaces (client & server)
npm install
```

### 3. Database Initialization
Ensure PostgreSQL is active, then create the application database:
```bash
# macOS (Homebrew PostgreSQL)
createdb singslot_dev

# Alternatively, using psql:
# psql -U postgres -c "CREATE DATABASE singslot_dev;"
```

### 4. Configure Environment Variables
```bash
# For local Node.js development (server/)
cp server/.env.example server/.env
# 1. Verify DATABASE_URL in server/.env matches your PostgreSQL username and password.
# 2. Set JWT_SECRET in server/.env with a unique random secret (e.g., `openssl rand -base64 32`).
#    Note: The server enforces fail-fast validation and will abort startup if JWT_SECRET is missing or blank.
# 3. Set STAFF_PASSWORD and CUSTOMER_PASSWORD in server/.env for local database seeding
#    (in production on Cloud Run, these are injected exclusively into the singslot-migrate job via GCP Secret Manager).
# 4. Set CORS_ORIGIN in server/.env (comma-separated allowed origins, e.g., http://localhost:3000,http://localhost:5173,http://localhost:8080; wildcard '*' is rejected).

# For Docker Compose (repository root)
cp .env.example .env
# Populate POSTGRES_USER, POSTGRES_PASSWORD, JWT_SECRET, STAFF_PASSWORD, CUSTOMER_PASSWORD, and CORS_ORIGIN in root .env before running `docker compose up`.
```

### 5. Run Database Migrations & Idempotent Seed
```bash
# Execute all committed Prisma migrations (including Lab 7 pricing & totalPrice backfill)
npm run prisma:migrate

# Idempotently seed 3 demo accounts and 9 karaoke rooms (with hourlyRate tiers)
npm run prisma:seed
```

### 6. Running the Application
```bash
# Terminal 1: Run Express Backend API (http://localhost:5001)
npm run dev:server

# Terminal 2: Run React Vite Client (http://localhost:3000)
npm run dev:client
```

### 7. Running Quality Checks & Tests
```bash
# Typecheck across both client and server
npm run typecheck

# Build production bundles for client and server
npm run build

# Run test suites serially (Single-worker, M1 8GB RAM safe: 136 server + 12 client = 148 tests)
npm test
```
*(Optional production container verification: `docker compose up --build` is available for Lab 5+ container checks; avoid running Docker concurrently with local dev on 8GB RAM machines per `AGENTS.md`.)*
