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
