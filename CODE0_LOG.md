# Code0 Development Log

How I used Code0 (Frigga Code Zero VS Code extension) while building this project,
what I checked myself, and what changed as a result.

---

## Task 1: User model with password hashing

- **What I asked Code0:** Create a Mongoose User model with name, email, password, role
  and student fields (program, year, branch, CGPA), bcrypt hashing in a pre-save hook,
  a comparePassword method and a toJSON transform that hides the password.
- **What it gave me:** A complete model. It also pointed out that Mongoose can't require
  student-only fields conditionally.
- **What I checked myself:** The pre-save hook used `async function (next)` and called
  `next()`. The project uses Mongoose 9, which no longer passes `next` to middleware, so
  this would have thrown "next is not a function" on the first registration.
- **What I changed:** Rewrote the hook as a plain async function without `next`. Kept the
  student fields optional at registration; students fill them in on their profile, and
  applying to a drive will require a complete profile.
- **Outcome:** Model works; passwords are hashed and never returned in responses.

## Task 2: JWT authentication (register / login)

- **What I asked Code0:** Register and login endpoints with JWT, express-validator rules,
  a validation middleware and a token helper, mounted at /api/auth.
- **What it gave me:** Code0 first wrote a plan, which I reviewed and approved, then built
  it as 3 tasks on a feature branch (`feat/jwt-auth`).
- **What I checked myself:** The User schema stores emails in lowercase, but the controller
  searched with the raw input. A mixed-case email would make registration fail with a 500
  (unique index error) and make login wrongly return 401.
- **What I changed:** Added `.trim().toLowerCase()` to the email validators so the
  controller always receives normalised input. Also trimmed the name.
- **Outcome:** Tested 6 cases by hand in Thunder Client: register (201), duplicate email
  with different case (409), login with mixed case (200), wrong password (401),
  invalid input (400), coordinator registration (201). All passed.

---

## Other tools used

- **Claude Code:** initial project scaffolding (folder structure, dependencies, health
  check, Jest/Supertest setup). No feature code.
- **Claude (chat):** planning, code review and debugging help. Suggested extra handling in
  the central error handler for MongoDB duplicate-key, validation and cast errors.

  ## Task 3: Auth and role middleware

- **What I asked Code0:** auth middleware that verifies the JWT and loads the user, and a
  requireRole(...roles) middleware; protect GET /api/auth/me.
- **What it gave me:** Both middleware files and an explanation of 401 vs 403.
- **What I checked myself:** requireRole assumed req.user always exists. If it's used on a
  route without auth before it, the server would crash with a 500.
- **What I changed:** Added a `!req.user` guard so it returns 403 instead of crashing.
- **Outcome:** /me tested in Thunder Client: valid token (200), no token (401),
  fake token (401).

  ## Task 4: Drive model and CRUD endpoints

- **What I asked Code0:** A Drive model with nested eligibility rules, and CRUD endpoints
  where only coordinators can create, and only the creator can edit or delete.
- **What it gave me:** A plan (reviewed and approved), then the controller and routes.
  It used a field whitelist so `createdBy` always comes from the logged-in user, and
  compared ObjectIds as strings for the ownership check.
- **What I checked myself:** Reviewing the plan, I suspected `Object.assign` would replace
  the whole nested eligibility object on a partial update. I tested it: a PUT with only
  `{ eligibility: { minCgpa: 8 } }` wiped programs, years and branches.
- **What I changed:** Gave Code0 the reproduction steps; it changed updateDrive to merge
  eligibility key by key. Re-tested: only minCgpa changes now.
- **Outcome:** Tested in Thunder Client: coordinator creates a drive (201), lists own
  drives (200), student tries to create (403), partial update keeps other fields (200).

## Task 5: Eligibility checker with unit tests

- **What I asked Code0:** A pure checkEligibility(student, drive, now) function that
  returns every failing reason, plus Jest unit tests.
- **What it gave me:** The function and 12 tests (eligible, each rule failing alone,
  all failing at once, empty = any, case-insensitive branch, CGPA at the boundary,
  incomplete profile). All 13 tests in the suite pass.
- **What I checked myself:** That a CGPA of 0 isn't treated as "missing"
  (it uses `=== undefined`, not `!cgpa`). Spotted that `years.includes()` is
  type-sensitive, so the profile endpoint must store year as a number. That's
  handled in the next task.
- **Why `now` is a parameter:** so the deadline tests don't depend on today's date.
- **Outcome:** Core business logic is isolated from the database and fully unit-tested.

## Task 6: Student profile and eligibility in drive listings

- **What I asked Code0:** A student-only profile endpoint that converts year/CGPA to
  numbers, and a myEligibility field on drives for students.
- **What it gave me:** The profile endpoint with a field whitelist, and a helper that
  adds myEligibility. Code0 caught on its own that a field added to a Mongoose document
  disappears from the JSON response, so it converts to a plain object first.
- **What I checked myself:** Sent year and CGPA as text ("3", "8.5") and a sneaky
  `"role": "coordinator"`. Year and CGPA were stored as numbers; role stayed "student".
- **Outcome:** Tested: incomplete profile, then the "complete your profile" reason;
  eligible profile, then eligible: true; CGPA 7.5, then "Requires CGPA of at least 8".

## Task 7: Job applications

- **What I asked Code0:** Apply to drives (blocked if ineligible or duplicate), applicant
  lists for coordinators, a student's own applications, status updates, hasApplied flag.
- **What it gave me:** Instead of check-then-insert, Code0 relied on a unique compound
  index and turned the duplicate-key error into a 409. I reviewed this: it's better,
  because check-then-insert has a race condition and the index makes it atomic.
- **Outcome:** Tested: eligible student applies (201), applies again (409).

## Task 8: React frontend and UI polish

- **What I asked Code0:** The full React frontend (auth, protected routes, student and
  coordinator dashboards), then a visual polish pass.
- **What it gave me:** All pages and components; it ran build and lint after each step.
- **What I checked myself:** After the polish, Code0 said the applicant status dropdown
  would "pick up the shared input styling automatically", but those styles were scoped
  to `.form select` and the table isn't in a form. I also spotted that the eligibility
  reasons box was inside the absolutely-positioned badge, so it would overlap the title.
- **What I changed:** Asked Code0 to add table-select styling and split the badge from the
  reasons callout. Verified both visually.
- **Outcome:** Clean, consistent UI; build, lint and all 13 server tests pass.
