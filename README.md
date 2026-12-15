# Placement Drive Portal

A MERN application for managing campus placement drives. Today, placement
coordinators forward every drive announcement to the entire student body, and
each student has to manually check whether they actually qualify — matching
the drive's program, year, branch and CGPA requirements against the
deadline themselves. This app puts that eligibility check in one place:
coordinators post a drive once with its rules, and students only see whether
(and why) they qualify, then apply with a single click.

## Features

### Student

- Register and log in as a student.
- Fill in and update a profile (program, year, branch, CGPA).
- Browse all posted drives, each showing company, title, stipend, location,
  mode and deadline.
- See a per-drive eligibility badge (eligible / not eligible) with the exact
  reasons when not eligible (e.g. wrong program, CGPA too low, deadline
  passed).
- Apply to a drive with one click — blocked automatically if not eligible or
  already applied.
- View their own applications and each one's status (applied / shortlisted /
  rejected).

### Coordinator

- Register and log in as a coordinator.
- Create, edit and delete drives, including eligibility rules (allowed
  programs, years, branches, minimum CGPA — each left empty means "any").
- See only the drives they created.
- View the list of applicants for a drive, with each applicant's name,
  email, program, year, branch and CGPA.
- Update an applicant's status (applied / shortlisted / rejected).

## Tech Stack

- **Database:** MongoDB (MongoDB Atlas) with Mongoose
- **Backend:** Node.js, Express
- **Auth:** JWT (jsonwebtoken), bcrypt (bcryptjs) for password hashing
- **Validation:** express-validator
- **Backend testing:** Jest + Supertest
- **Frontend:** React + Vite
- **HTTP client:** axios
- **Routing:** react-router-dom

## Architecture

```mermaid
graph LR
  A["React + Vite client"] -->|"HTTP via axios (Vite dev proxy: /api)"| B["Express API"]
  B -->|Mongoose| C[("MongoDB Atlas")]
```

### `server/src`

- `config/` — MongoDB connection setup.
- `controllers/` — request handlers for auth, user profile, drives and
  applications.
- `middleware/` — JWT auth, role guard (`requireRole`), and the
  express-validator error formatter.
- `models/` — Mongoose schemas: `User`, `Drive`, `Application`.
- `routes/` — Express routers, mounted in `app.js`.
- `utils/` — the JWT signing helper and the pure eligibility checker.
- `app.js` — the Express app: middleware, route mounting, central error
  handler.
- `server.js` — entry point: DNS workaround, DB connection, starts the
  server.

### `client/src`

- `api/` — one axios instance plus one function per backend endpoint.
- `components/` — shared UI pieces (navbar, route guard, forms, tables,
  badges).
- `context/` — `AuthContext`, holding the logged-in user and
  login/register/logout.
- `pages/` — `Login`, `Register`, `StudentDashboard`, `CoordinatorDashboard`.
- `App.jsx` — route definitions.
- `main.jsx` — React root and router setup.
- `index.css` — design tokens and all styling.

### Eligibility check

`checkEligibility(student, drive, now)` in `server/src/utils/eligibility.js`
is a pure function — it takes plain data in and returns plain data out, with
no database access. It first checks whether the student's profile is
complete; if not, it returns a single "complete your profile" reason. If the
profile is complete, it checks programs, years, branches, minimum CGPA and
the deadline, and **collects every failing reason** rather than stopping at
the first one. The `now` parameter defaults to the current time but can be
passed in explicitly, which is what makes it possible to unit test the
deadline rule without depending on the actual date. It's covered by 12 Jest
unit tests (see [Testing](#testing)).

## API Reference

| Method | Path                           | Who can call it                    | Description                                                                                                        |
| ------ | ------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| GET    | `/api/health`                  | Public                             | Health check, returns `{ status: 'ok' }`                                                                           |
| POST   | `/api/auth/register`           | Public                             | Register as a student or coordinator; returns the user and a JWT                                                   |
| POST   | `/api/auth/login`              | Public                             | Log in; returns the user and a JWT                                                                                 |
| GET    | `/api/auth/me`                 | Authenticated                      | Return the logged-in user                                                                                          |
| PUT    | `/api/users/profile`           | Student                            | Update program, year, branch and/or CGPA                                                                           |
| GET    | `/api/drives`                  | Authenticated                      | List drives — coordinators see only their own; students see all drives, each with `myEligibility` and `hasApplied` |
| POST   | `/api/drives`                  | Coordinator                        | Create a drive                                                                                                     |
| GET    | `/api/drives/:id`              | Authenticated                      | Get one drive                                                                                                      |
| PUT    | `/api/drives/:id`              | Coordinator (creator only)         | Update a drive (partial update)                                                                                    |
| DELETE | `/api/drives/:id`              | Coordinator (creator only)         | Delete a drive                                                                                                     |
| POST   | `/api/drives/:id/apply`        | Student                            | Apply to a drive; rejected if not eligible or already applied                                                      |
| GET    | `/api/drives/:id/applicants`   | Coordinator (creator only)         | List applicants for a drive, with student details                                                                  |
| GET    | `/api/applications/me`         | Student                            | List the student's own applications                                                                                |
| PATCH  | `/api/applications/:id/status` | Coordinator (creator of the drive) | Update an application's status                                                                                     |

## Setup and Installation

**Prerequisites:**

- Node.js (LTS)
- A MongoDB Atlas cluster (or any reachable MongoDB connection string)

**Steps:**

```bash
git clone https://github.com/pun33th45/placement-drive-portal.git
cd placement-drive-portal

cd server
npm install

cd ../client
npm install
```

Copy `server/.env.example` to `server/.env` and fill in the values:

| Variable     | Meaning                                                 |
| ------------ | ------------------------------------------------------- |
| `PORT`       | Port the Express server listens on (defaults to `5001`) |
| `MONGO_URI`  | MongoDB connection string (Atlas or local)              |
| `JWT_SECRET` | Secret used to sign and verify JWTs                     |

## Running the App

**Backend** (from `server/`):

```bash
npm run dev
```

Runs at `http://localhost:5001`. Confirm it's up with `GET /api/health`.

**Frontend** (from `client/`):

```bash
npm run dev
```

Runs at `http://localhost:5173` (Vite's default port), and proxies `/api`
requests to the backend.

**Backend tests** (from `server/`):

```bash
npm test
```

**Demo accounts:** there's no seed script — on a fresh database, register
these through the app's Register page first, then log in with them:

- Coordinator: `coord@example.com` / `secret123`
- Student: `test@example.com` / `secret123`

## Screenshots

### Login

![Login page](screenshots/01-login.png)

### Register (choose student or coordinator)

![Register page](screenshots/02-register.png)

### Coordinator: my drives

![Coordinator home](screenshots/03-coordinator-home.png)

### Coordinator: creating a drive with eligibility rules

![Drive form, part 1](screenshots/04-drive-form-1.png)
![Drive form, part 2](screenshots/05-drive-form-2.png)

### Coordinator: drives list after adding a new drive

![Coordinator drives](screenshots/06-coordinator-drives.png)

### Coordinator: applicants for a drive, with status update

![Applicants](screenshots/07-applicants.png)

### Student: profile, stats and drives with eligibility

![Student dashboard](screenshots/08-student-dashboard.png)

### Student: my applications and their status

![My applications](screenshots/09-my-applications.png)

## Testing

**Automated (13 Jest/Supertest tests, `server/tests`):**

- `health.test.js` (1 test) — `GET /api/health` returns 200.
- `eligibility.test.js` (12 tests) — covers a fully eligible student; each
  rule failing on its own (program, year, branch, CGPA, deadline); several
  rules failing at once; empty eligibility arrays meaning "open to anyone";
  a missing eligibility object meaning no restrictions; branch matching
  that ignores case and surrounding spaces; a CGPA exactly at the minimum
  still counting as eligible; and an incomplete student profile short-
  circuiting to a single "complete your profile" reason.

**Manual (Thunder Client):** the full API was exercised by hand against a
real database, checking the status codes returned in each case — `201`
(created), `400` (validation failures), `401` (missing/invalid token, wrong
credentials), `403` (wrong role, or not the resource's owner), `404`
(resource not found), and `409` (duplicate email at registration, duplicate
application).

## AI Development Experience with Code0

This project was built with Code0 (Frigga's Code Zero), end to end, on
feature branches. For each feature: Code0 wrote a
plan, I reviewed and approved it, it built the plan as a set of tasks on a
branch, and I reviewed every resulting change and tested it by hand (Thunder
Client for the API, the browser for the UI) before merging. The full,
task-by-task log is in [`CODE0_LOG.md`](CODE0_LOG.md); the highlights where I
caught and fixed real problems:

- **User model:** the generated pre-save hook used the old
  `async function (next)` signature. This project uses Mongoose 9, which no
  longer passes `next` to middleware, so the first registration would have
  thrown `next is not a function`. Fixed by rewriting it as a plain async
  function.
- **JWT auth:** the schema lowercases emails, but the login/register
  controllers queried with the raw input — a mixed-case email would fail
  registration with a 500 and make login wrongly return 401. Fixed by adding
  `.trim().toLowerCase()` to the email validators.
- **Auth/role middleware:** `requireRole` assumed `req.user` was already set,
  so using it without `auth` first would crash the server with a 500
  instead of failing cleanly. Added a guard so it returns 403 instead.
- **Drive CRUD — partial eligibility update:** a `PUT` with only
  `{ eligibility: { minCgpa: 8 } }` was wiping `programs`, `years` and
  `branches`, because `Object.assign` replaces the whole nested object. I
  reproduced it, reported it, and had the update logic changed to merge
  `eligibility` key by key instead.
- **Applications — race condition:** instead of a naive "check if an
  application exists, then insert", the unique compound index on
  `{ student, drive }` makes duplicate prevention atomic, and the
  duplicate-key error is turned into a clean `409`. I reviewed this choice
  and preferred it over check-then-insert, which has a race window under
  concurrent requests.
- **UI polish — two visual bugs:** the applicant status dropdown stayed
  unstyled because the shared input styles were scoped to `.form select`,
  and the table isn't inside a form; and the eligibility reasons box was
  nested inside the absolutely-positioned eligibility badge, so it floated
  over the drive title instead of sitting in the page flow. Both were
  fixed (dedicated `td select` styling, and splitting the badge from the
  reasons callout into separate elements) and verified visually.

**Other tools, honestly noted:** Claude Code was used for the initial
project scaffolding (folder structure, dependencies, the health check, the
Jest/Supertest setup) — no feature code. Claude (chat) was used for planning
and code review alongside Code0, including suggesting the central error
handler's extra handling for MongoDB duplicate-key, validation and cast
errors.

## Known Limitations

- Anyone can register as a coordinator — there's no invite or admin-approval
  flow, which a real deployment would need.
- No email notifications (e.g. on status change) and no resume upload.
- Deadlines are stored as dates only (UTC midnight), not date-times.
- The frontend has no automated tests; only the backend does.
- `server/src/server.js` sets custom DNS servers (`8.8.8.8`, `1.1.1.1`) as a
  workaround for MongoDB Atlas SRV lookups failing on some networks.

## Author

**Puneeth Raj Yadav** — GitHub: [@pun33th45](https://github.com/pun33th45)
