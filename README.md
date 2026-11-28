# SingSlot — Karaoke Room Reservation & Management System

> **Course:** CPE 334 Introduction to Software Engineering in the Age of AI Agents  
> **Topic 1:** Appointment and Scheduling System  
> **Team:** 2 Students (@Phenwatsa & @lephirada)  
> **Status:** Maintained Production Release (`v0.2.0-sprint2` — Sprint 1 + Lab 7 Rules/Pricing + Sprint 2 Operations)  

---

## 🎤 About SingSlot

SingSlot is a full-stack web reservation platform tailored for a single-venue private karaoke establishment. It features categorized room capacity tiers (Small ฿200/hr, Medium ฿350/hr, Large ฿500/hr) operating daily between **10:00 and 24:00 ICT (UTC+7)** partitioned into **14 discrete 1-hour slots (indexed 0 to 13)**. The system provides online bookings with operational guards (60-minute cutoff, Peak-Hour 3-hour cap, 6-hour daily customer quota, server-authoritative pricing), walk-in cashier bookings, cancellations/rescheduling, room maintenance blocks, and staff master schedule search over a unified PostgreSQL database with zero-conflict concurrency guarantees.

---

## 📚 Project Documentation

All formal software engineering specifications and lab evidence are maintained under the [`docs/`](./docs/) directory:

- [**Software Requirements Specification (SRS)**](./docs/system-specifications/srs.md): Product scope, actors, `FR-01`–`FR-14`, `BR-01`–`BR-12`, and `NFR-01`–`NFR-05`.
- [**Feature Catalog**](./docs/system-specifications/features.md): Baseline features `F-01` through `F-14` mapped across 3 sprints.
- [**Requirements Traceability Matrix**](./docs/system-specifications/traceability.md): Bidirectional traceability mapping requirements, business rules, and acceptance criteria to automated test IDs.
- [**System-Level Design Specification (SDS)**](./docs/system-specifications/system-sds.md): Decoupled architecture, ERD, database constraints, pessimistic locking (`users` → `rooms` `FOR UPDATE`), and API conventions.
- [**Three-Sprint Development Plan**](./docs/sprints/plan.md): 3-sprint roadmap, video milestones, and feasibility justification.
- [**Sprint 1 Engineering Contracts (v1.3.0)**](./docs/sprints/sprint-1/contracts.md): Maintained Sprint 1 API contracts, Acceptance Criteria, and Software Test Specifications (including Lab 7 rules & pricing).
- [**Sprint 2 & 3 Contracts**](./docs/sprints/sprint-2/contracts.md): Walk-in (`F-07`), Cancel/Reschedule (`F-08`), Room Blocks (`F-09`), and Search (`F-10`).
- [**Lab 7 Maintenance & Release Readiness**](./docs/labs/lab-07/metrics-readiness.md): Change Impact Analysis ([`change-impact.md`](./docs/labs/lab-07/change-impact.md)), Post-Deployment Live Verification ([`post-deploy-checks.md`](./docs/labs/lab-07/post-deploy-checks.md)), Engineering Metrics, and Release Readiness Review.
- [**Team & Agent Working Rules**](./AGENTS.md): Hardware memory guards (M1 8GB RAM), Git protocols, TDD rules, and UI layout conventions.
- [**AI Usage & Governance Logs**](./docs/ai-use.md): Representative prompt disclosure and engineering reflection across sprints and labs.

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
cp server/.env.example server/.env
# 1. Verify DATABASE_URL in server/.env matches your PostgreSQL username and password.
# 2. Set JWT_SECRET in server/.env with a unique random secret (e.g., `openssl rand -base64 32`).
#    Note: The server enforces fail-fast validation and will abort startup if JWT_SECRET is missing or blank.
# 3. Set STAFF_PASSWORD and CUSTOMER_PASSWORD in server/.env for local database seeding
#    (in production on Cloud Run, these are injected exclusively into the singslot-migrate job via GCP Secret Manager).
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

# Run test suites serially (Single-worker, M1 8GB RAM safe: 118 server + 12 client tests)
npm test
```
*(Optional production container verification: `docker compose up --build` is available for Lab 5+ container checks; avoid running Docker concurrently with local dev on 8GB RAM machines per `AGENTS.md`.)*
