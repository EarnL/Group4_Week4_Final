# DLL Faculty Consultation Hour Scheduler

**A Web-Based Appointment Scheduling System for IT Faculty and Students**  
*Mini Capstone Project — Bachelor of Science in Information Technology (BSIT)*  
*Dalubhasaan ng Lungsod ng Lucena (DLL), Lucena City, Quezon*

**Group 4:** Arnel N. Caparros · Robert Josh F. Deiparine · Raeven Ladine P. Maranan  
**Live Portal:** https://earnl-it-consultation.netlify.app  
**Timezone:** Philippine Time (`Asia/Manila`)

---

## Overview

The **Faculty Consultation Hour Scheduler** replaces manual, Messenger-based, and first-come, first-served consultation sign-ups at the DLL Information Technology (BSIT) Department with a conflict-free web portal. It supports student self-registration, live faculty availability discovery, appointment approvals and two-way rescheduling, QR/student-number arrival check-in, a live virtual consultation queue, in-app reminders, department analytics, and verified database backups.

All **19 Week 1 functional requirements (`FR-01` – `FR-19`)** are implemented and verified, alongside campus-ready enhancements including QR pass check-in, live queuing, `.ics` calendar exports, and an installable mobile Progressive Web App (PWA).

---

## Key Features

### Student Module
- **Instant Self-Registration & Sign-In:** Register using a unique student number (3–30 letters, digits, or hyphens), full name, course/section, and an 8+ character password (`BSIT` department scoped).
- **Interactive Faculty Directory:** Searchable BSIT faculty cards showing specializations, office locations/instructions, and next available consultation slot.
- **Conflict-Free Booking & Smart Recommendations:** Multi-step booking with highlighted published hours and blocked dates, earliest conflict-free slot recommendations, and predefined/custom consultation purposes.
- **Appointment Management & Calendar Sync:** Track status (`pending`, `approved`, `checked-in`, `completed`, `rejected`, `cancelled`, `no-show`), request reschedules without losing the original slot, cancel bookings, and download `.ics` calendar invites.
- **Consultation QR Pass & Live Queue:** View/print an approved Consultation Pass (QR code + manual code fallback) and track live queue position with optional audio/browser **Queue Alerts**.

### Faculty Module
- **Flexible Availability Management:** Configure recurring weekly or date-specific consultation hours with **15, 30, 45, or 60-minute** slot durations, plus full-day or partial-day unavailability blocks. Conflicting edits flag affected bookings instead of silently cancelling them.
- **Streamlined Request Approvals:** One-click **Approve** and **Reject** (with required reason) buttons on pending requests, quick **Review** buttons on the Dashboard, and expired-slot protection that prompts **Propose new time** or **Reject** when a requested time has passed.
- **Schedule Calendar & Student Roster:** Day, Week, and Month schedule views (`My Schedule`), consultation venue/meeting-link settings in **My Profile** (notifying upcoming students on change), and a searchable **My Students** history view.
- **QR Check-In & Live Virtual Queue:** Faculty-only arrival review and confirmation via camera QR scan, manual code, or **Student Number** lookup (opens 15 minutes before the slot; late arrivals require a recorded reason). Manage active consultations with **Start Serving**, **Skip**, **Recall**, **Complete** (with optional summary/action items), and **Print Sheet**.

### Administrator Module
- **Role-Grouped User Governance:** Manage accounts in **User Accounts** separated into **Faculty Members**, **Students**, and **Administrators** with filter tabs, search, creation, editing, password resets, and deactivation/reactivation (deactivating a faculty account revokes sessions and notifies students with upcoming bookings).
- **IT Department Records & Analytics:** Searchable, paginated monitoring across all appointment statuses, BSIT-wide KPI dashboards, and formula-safe CSV exports across all matching records.
- **Verified Backups:** Create and download integrity-checked database backups (`SQLite` locally or compressed `.json.gz` snapshots on PostgreSQL) with full audit logging.

### Security, Performance & PWA
- `bcryptjs` password hashing, regenerated session IDs on login, persistent database-backed sessions, Remember Me support (7-day option), session revocation on password change/deactivation, login/registration rate limiting, same-origin write checks, strict `Content-Security-Policy` headers, HTML escaping, and CSV/ICS neutralization.
- No sensitive student PII or QR payloads cached in `localStorage` or the service worker; compressed logos/avatars, lazy-loaded QR libraries, subtle GPU-accelerated UI animations (`prefers-reduced-motion` aware), and an installable mobile PWA shell.

---

## Quick Start (Run Locally)

### Prerequisites
- **Node.js** (verified on Node.js `24.14.0`; v20+ LTS supported) with `npm`

### Setup & Launch
Open PowerShell or a terminal in the directory containing `package.json`:

```powershell
# 1. Install dependencies (first time only)
npm install

# 2. Start the local server
npm start
```

Open **http://localhost:3000** in Chrome or Edge. Press `Ctrl + C` in the terminal to stop cleanly.

### Useful Commands

```powershell
npm run dev            # Auto-restart server on code changes
npm test               # Run all 56 automated integration, security, PWA & UI tests
npm run setup:admin -- --username admin --name "System Administrator"
npm run build:netlify  # Build Netlify frontend bundle with API proxy
```

> Use separate browser profiles or a private/incognito window to test Student, Faculty, and Admin accounts simultaneously.

### Demo Accounts (Fresh Local Database)
When starting with an empty `users` table (and `SEED_DEMO` not set to `false`), the server seeds sample BSIT accounts:
- **Student:** `student@dll.edu.ph` / `123456` (select the **Student** tab)
- **Faculty:** `faculty@dll.edu.ph` (or `FAC-001`) / `123456` (select the **Faculty** tab)
- **Admin:** Created locally with `npm run setup:admin -- --username admin --name "System Administrator"` (prints a generated password once, or reads `ADMIN_PASSWORD` from the environment; select the **Admin** tab).

Existing databases keep their actual passwords; new passwords require **8–72 UTF-8 bytes**.

---

## Consultation Workflow

1. **Publish Hours:** Faculty set weekly or date-specific consultation hours (15–60 min slots) and room/online instructions.
2. **Book Slot:** Students pick a faculty member, date, and open slot, then submit a consultation purpose.
3. **Approve or Reschedule:** Faculty approve, reject (with reason), or propose a new time.
4. **Confirm Arrival:** On the scheduled `Asia/Manila` date (opening 15 minutes early), the assigned faculty scans the student's QR pass, enters the code, or looks up their student number.
5. **Serve & Complete:** Faculty call students in scheduled order (`Start Serving`, `Skip`, `Recall`, `Complete` with optional summary notes). Deduplicated in-app reminders trigger 24 hours and 30 minutes before approved consultations.

---

## Verification & Quality Summary

| Check | Result | Scope |
| :--- | :---: | :--- |
| **Automated Test Suite (`npm test`)** | **56 / 56 Passing** | SQLite & embedded PostgreSQL transactions, concurrency/double-booking locks, auth & role isolation, CSP/origin security, QR check-in, rescheduling, backups/restore, PWA manifest/SW, Netlify proxy routing, and JSDOM UI flows |
| **Week 3 Campus UAT** | **51 / 51 Passing** | 17 student & faculty features tested by 3 DLL BSIT campus respondents (2 IT students, 1 IT faculty) |

---

## Architecture & Project Structure

| Path | Description |
| :--- | :--- |
| `server.js` | Express API, session store, security/CSP middleware, analytics, CSV export, live queue, and demo seeder |
| `scheduling.js` | Transactional slot validation, booking, two-way rescheduling, partial-day blocks, reminders, and admin records |
| `accounts.js` | Account migrations, student self-registration, admin account governance, and audit log |
| `checkin.js` | Faculty-only arrival review/confirmation, QR pass endpoint, and student-number lookup |
| `storage.js` | Dual database adapter (`better-sqlite3` for local SQLite; `pg` / `PGlite` for PostgreSQL) |
| `backups.js`, `postgres-backups.js`, `postgres-transfer.js` | Verified SQLite and compressed PostgreSQL backup/export/import utilities |
| `sqlite-schema.js`, `deploy/postgres-schema.sql` | Local SQLite schema and hosted PostgreSQL 18 schema |
| `public/` | Active frontend (`index.html`, `manifest.webmanifest`, `sw.js`, `offline.html`, `css/`, `js/`, `images/`) |
| `scripts/` | CLI tools (`setup-admin.js`, `build-netlify.js`, `restore-backup.js`, `migrate-postgres.js`, `restore-postgres.js`) |
| `tests/` | Automated test suites (`integration.test.js`, `workflows.test.js`, `postgres.test.js`, `checkin-window.test.js`, `pwa.test.js`, `deployment.test.js`, `netlify.test.js`) |
| `docs/` | Project documentation, ERD/architecture, deployment guides, test reports, and evaluation kit |

*Legacy root `index.html` and `style.css` have been removed; only `public/` is served by the application.*

---

## Environment Variables & Deployment

### Environment Variables (Local PowerShell Example)

```powershell
$env:PORT = '3001'
npm start
```

| Variable | Purpose |
| :--- | :--- |
| `PORT` | HTTP port (default: `3000`) |
| `DB_PATH` / `SESSION_DB_PATH` | Override local SQLite database file paths (defaults: `scheduler.db`, `sessions.db`) |
| `DATABASE_URL` | PostgreSQL connection string (enables hosted PostgreSQL mode for data and sessions) |
| `SESSION_SECRET` | Session signing secret (required in production, min 32 chars; auto-generated locally into `.session-secret`) |
| `PUBLIC_URL` | Public HTTPS origin allowed for same-origin checks and sitemap/robots generation |
| `TRUST_PROXY` | Set to `loopback` (same-machine reverse proxy) or `1` (single trusted proxy such as Render) |
| `SEED_DEMO` | Set to `false` to disable sample data seeding (disabled automatically in `NODE_ENV=production`) |

### Hosted Deployment (Live)
- **Frontend:** Netlify (`netlify.toml` + `npm run build:netlify`) at https://earnl-it-consultation.netlify.app, proxying `/api/*` to the backend so `HttpOnly`, `Secure` cookies remain first-party.
- **Backend:** Render (`render.yaml`) running Node.js with `/healthz` health checks.
- **Database:** Neon PostgreSQL 18 (Singapore region).
- **Alternative Self-Hosting:** `Dockerfile`, `compose.yaml`, and `deploy/Caddyfile` are included for single-server HTTPS deployment.

See [Render & Netlify Deployment Guide](docs/RENDER_NETLIFY_DEPLOYMENT.md) and [Deployment & Recovery Guide](docs/DEPLOYMENT.md) for backup/restore and release steps.

---

## Project Documentation

- [User Guide](docs/USER_GUIDE.md)
- [System Architecture, Diagrams, ERD & Data Dictionary](docs/SYSTEM_DESIGN.md)
- [Deployment & Recovery](docs/DEPLOYMENT.md)
- [Render & Netlify Deployment Status](docs/RENDER_NETLIFY_DEPLOYMENT.md)
- [Hosting & Phone Installation (PWA)](docs/HOSTING_AND_PHONE_INSTALL.md)
- [Requirements & Test Plan](docs/REQUIREMENTS_AND_TESTS.md)
- [Automated Test Report](docs/TEST_REPORT.md)
- [User Acceptance & ISO/IEC 25010 Evaluation Kit](docs/evaluation/EVALUATION_KIT.md)
