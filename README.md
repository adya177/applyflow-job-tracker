# ApplyFlow — Job Application Tracker

ApplyFlow is a MERN-stack application for keeping a personal job search organized. It gives job seekers one place to track application stages, dates, follow-ups, and notes instead of relying on scattered spreadsheets or reminders.

## Live application

- **Frontend:** [https://applyflow-job-tracker-five.vercel.app](https://applyflow-job-tracker-five.vercel.app)
- **Backend API:** [https://applyflow-api-ll7e.onrender.com](https://applyflow-api-ll7e.onrender.com)
- **API health check:** [https://applyflow-api-ll7e.onrender.com/api/health](https://applyflow-api-ll7e.onrender.com/api/health)
- **GitHub repository:** [https://github.com/adya177/applyflow-job-tracker](https://github.com/adya177/applyflow-job-tracker)

The backend is hosted on Render. If its free service has gone inactive, its first request may take longer while it starts.

## Features

- Register and log in with a username and password.
- Passwords are hashed with bcryptjs before being stored.
- JWT-protected profile and application API routes.
- Create, view, edit, change status, search, filter, sort, and delete personal job applications.
- Dashboard totals, stage counts, response rate, and upcoming follow-ups.
- Profile page with account details and application history. Profile editing is not currently implemented.
- Responsive dashboard and application forms with loading, empty, validation, and error feedback.
- Help & Feedback lets a user prepare and copy a message locally. It does not send or save feedback because no submission service is configured.

## Technology stack

| Technology | Role in ApplyFlow |
| --- | --- |
| MongoDB | Stores user profiles and job applications. |
| Mongoose | Defines schemas and performs MongoDB queries. |
| Express.js | Provides the JSON API and middleware. |
| Node.js | Runs the backend service. |
| React.js | Renders the frontend and manages application state. |
| Vite | Runs the frontend development server and creates production builds. |
| bcryptjs | Hashes passwords and checks login credentials. |
| jsonwebtoken | Signs and verifies seven-day authentication tokens. |
| Lucide React | Provides interface icons. |

## Architecture

The React single-page application in `client/` calls the Express API in `server/` through `client/src/api.js`. The frontend API base URL is selected by `VITE_API_URL`. Authenticated API requests include a bearer token stored in browser `sessionStorage`.

The server verifies the token in `server/src/middleware/requireAuth.js`, then uses the token subject as the authenticated user's MongoDB ID. Application list, detail, create, update, and delete operations are scoped to that ID. The `Application` document has an owner reference to the `User` model, so callers cannot select another user's records by submitting an owner ID.

Passwords are hashed with bcryptjs. The API returns an allowlisted user profile and does not include the password hash. Tokens are signed with the backend-only `JWT_SECRET` and expire after seven days. The frontend removes a token and returns to authentication when a protected request receives an unauthorized response.

### Repository layout

```text
.
├── client/
│   ├── src/
│   │   ├── App.jsx                 # Dashboard, application list, and dialogs
│   │   ├── AuthPage.jsx            # Registration and login
│   │   ├── ProfilePage.jsx         # Read-only profile and application history
│   │   ├── api.js                  # Frontend API client and token handling
│   │   ├── index.css               # Application and responsive styles
│   │   └── main.jsx                # React entry point
│   ├── vercel.json                 # SPA route fallback
│   └── package.json
├── server/
│   ├── src/
│   │   ├── index.js                # Express app, CORS, health, and startup
│   │   ├── middleware/
│   │   │   └── requireAuth.js      # JWT authentication
│   │   ├── models/
│   │   │   ├── Application.js
│   │   │   └── User.js
│   │   └── routes/
│   │       ├── applications.js
│   │       └── auth.js
│   └── package.json
├── docs/screenshots/
├── CODE0_DEVELOPMENT_LOG.md
└── package.json                    # Runs frontend and backend in development
```

## Installation and local setup

### Prerequisites

- Node.js **20.19 or later and earlier than 25**, and npm.
- A MongoDB instance available locally or a MongoDB connection string. The API defaults to `mongodb://127.0.0.1:27017/applyflow` for local development.

### Install and configure

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/adya177/applyflow-job-tracker.git
   cd applyflow-job-tracker
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Copy `server/.env.example` to `server/.env`. Keep the example placeholders and set a local MongoDB URI and a unique random JWT secret in the ignored `.env` file.

3. Copy `client/.env.example` to `client/.env`. For local development its API URL should be:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. Start MongoDB, then run both apps from the repository root:

   ```bash
   npm run dev
   ```

   The Vite frontend is served on port 5173 and the API uses port 5000 by default. The backend exits at startup if `JWT_SECRET` is missing.

5. To build the frontend or run the backend separately:

   ```bash
   npm run build --prefix client
   npm start --prefix server
   ```

### Environment variables

Use placeholder values in documentation. Keep real values in ignored local environment files or the backend hosting provider's environment settings. Never put MongoDB credentials or JWT secrets in frontend variables.

| Variable | Service | Purpose | Example placeholder |
| --- | --- | --- | --- |
| `MONGODB_URI` | Backend | MongoDB connection string. | `mongodb://127.0.0.1:27017/applyflow` |
| `JWT_SECRET` | Backend | Secret used to sign and verify JWTs. Use a long random value. | `replace-with-a-long-random-secret` |
| `CLIENT_ORIGIN` | Backend | Exact browser origin allowed by CORS. | `http://localhost:5173` |
| `PORT` | Backend | HTTP port; hosting platforms supply this in production. | `5000` |
| `VITE_API_URL` | Frontend | API base URL, including the `/api` prefix. | `http://localhost:5000/api` |

The repository's `.gitignore` excludes local `.env` files. The backend must receive `MONGODB_URI`, `JWT_SECRET`, and the production `CLIENT_ORIGIN` through private environment settings. Vite variables are included in browser assets at build time, so only the public API base URL belongs there.

## API reference

All endpoints use JSON. Successful responses generally wrap their result in `data`; errors use `error.message` and may include field-level validation errors. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/` | No | Returns the API running message and `status: "ok"`. |
| GET | `/api/health` | No | Returns API status and current Mongoose connection state (`connected` or `disconnected`). |
| POST | `/api/auth/signup` | No | Validates registration details, creates the account, hashes the password, and returns a token with a safe user profile. |
| POST | `/api/auth/login` | No | Verifies username and password; returns a token and safe profile on success. |
| GET | `/api/auth/me` | Yes | Returns the authenticated user's safe profile. |
| GET | `/api/auth/profile` | Yes | Returns the authenticated user's safe profile and their application history. |
| GET | `/api/applications` | Yes | Lists the authenticated user's applications. Optional `status` and `search` query parameters filter by status or company/role text. |
| GET | `/api/applications/dashboard` | Yes | Returns total and per-status counts, upcoming follow-ups, and response rate. |
| GET | `/api/applications/:id` | Yes | Retrieves one application owned by the authenticated user. |
| POST | `/api/applications` | Yes | Validates and creates an application for the authenticated user (201 on success). |
| PATCH | `/api/applications/:id` | Yes | Validates and updates supported fields on an owned application. |
| DELETE | `/api/applications/:id` | Yes | Deletes an owned application. |

Application statuses: `Wishlist`, `Applied`, `Interviewing`, `Offer`, `Rejected`, and `Withdrawn`. Invalid input receives a 400 response, duplicate account details receive 409, invalid credentials or missing/expired authentication receive 401, and a record that is not owned by the caller is returned as not found.

## Screenshots

The screenshots below are stored in `docs/screenshots/`.

### Dashboard

![ApplyFlow dashboard](docs/screenshots/applyflow-dashboard.png)

### Empty dashboard

![ApplyFlow empty dashboard](docs/screenshots/dashboard-empty-state.jpg)

### Dashboard with an application

![ApplyFlow dashboard summary](docs/screenshots/dashboard-summary.jpg)

### Applications list

![ApplyFlow applications list](docs/screenshots/applications-list.jpg)

### Add application form

![ApplyFlow add application form](docs/screenshots/add-application-form.jpg)

## Deployment

The existing application is hosted on **Vercel** (frontend) and **Render** (backend); the URLs are listed above. This documentation update does not deploy or change provider settings.

The current Render API service uses the `server/` directory, installs backend dependencies, starts with `npm start`, and exposes `/api/health` as its health check. Configure `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` in the Render service's private environment settings. Set `CLIENT_ORIGIN` to `https://applyflow-job-tracker-five.vercel.app`.

The Vercel project serves the Vite app from `client/`; its SPA rewrite is configured in `client/vercel.json`. Set the production `VITE_API_URL` to `https://applyflow-api-ll7e.onrender.com/api` and build the client with `npm run build`, publishing the `dist` directory. The API URL is public configuration, not a secret.

## Code0-Assisted Development Activities

Code0 was used as a development assistance tool to review the existing code, reason about application behavior, identify issues, and guide debugging. Implementation and verification remained part of the project development process. The first four activities correspond to the original entries in [CODE0_DEVELOPMENT_LOG.md](CODE0_DEVELOPMENT_LOG.md); the fifth describes the later comprehensive audit. The log remains the source for the four original activity records and does not add a fifth dated entry.

### Activity 1 — Application Architecture Review

**Objective:** Understand the whole request and data path: React UI, Express API, JWT identity, and MongoDB ownership.

**Code0 assistance:** Helped trace the frontend API client to the Express routes, explain how the bearer token is attached and verified, and map how the authenticated user's ID is applied to database operations.

**Code/files and implementation:** Reviewed `client/src/api.js`, `client/src/App.jsx`, `server/src/index.js`, `server/src/middleware/requireAuth.js`, the authentication and application routes, and both Mongoose models. The API client uses `VITE_API_URL`, attaches the session token for protected calls, and parses API responses. The middleware verifies the token and sets `req.userId`; application queries use that identity as the owner filter. This activity is recorded as an architecture review, not as a separate code patch.

**Independent verification:** Compared API methods and route registration with the middleware and model queries in those files.

**Outcome:** Established how login identity flows through the API and how application records are associated with a single account.

### Activity 2 — Signup Validation and Password Security

**Objective:** Ensure registration handles invalid and duplicate account details and protects credentials.

**Code0 assistance:** Helped review username/email normalization and uniqueness, required fields, password validation and hashing, invalid-request handling, and safe authentication responses.

**Code/files and implementation:** Reviewed `server/src/routes/auth.js` and `server/src/models/User.js`. The current signup handler checks JSON-object input, validates and bounds profile fields, normalizes usernames and email addresses, checks duplicates, and hashes passwords with bcryptjs before persistence. The current code also limits new passwords to at least eight characters and at most 72 UTF-8 bytes. The schema excludes `passwordHash` from ordinary queries, and the `safeUser` response helper omits it. Login compares the submitted password with its stored hash and returns a seven-day JWT with the safe profile. The original activity log describes a review; the later audit improvements are documented separately in Activity 5.

**Independent verification:** Checked the route, schema, duplicate-key handling, login comparison, token creation, and response fields in source.

**Outcome:** Confirmed the credential handling flow and tightened registration request validation during the later audit without returning password hashes to the client.

### Activity 3 — Job Application Form Improvements

**Objective:** Make adding and editing an application understandable, validate user input, and communicate save errors.

**Code0 assistance:** Helped review the add/edit path, required fields, URL input, field-level validation, save/error feedback, and responsive layout considerations.

**Code/files and implementation:** Reviewed `ApplicationModal` in `client/src/App.jsx`, the API methods in `client/src/api.js`, `server/src/routes/applications.js`, and the `Application` schema. The form provides company, role, status, dates, job URL, and notes. It validates required company/role values and URL scheme before submission, displays field/API errors and saving state, and sends create or update requests. The server now independently validates supported fields and rejects malformed values.

**Independent verification:** Matched form submissions to the backend POST/PATCH handlers, inspected both client and server validation, and included create/edit API behavior in local integration checks. A browser-based visual/responsive interaction check was not available in this run.

**Outcome:** The client and server both check application data, and users receive validation and request feedback for add/edit operations.

### Activity 4 — Profile and Per-User Application Access

**Objective:** Ensure profile information and application history belong to the authenticated account and prevent cross-account access.

**Code0 assistance:** Helped trace profile requests and review how JWT middleware and user-specific database filters protect application operations.

**Code/files and implementation:** Reviewed `client/src/ProfilePage.jsx`, `client/src/api.js`, `server/src/routes/auth.js`, `server/src/middleware/requireAuth.js`, and `server/src/routes/applications.js`. The profile endpoint retrieves the user and their applications using `req.userId`. Application list/detail/update/delete queries include the authenticated user's ID; create assigns that ID on the server. Profile display is implemented, but profile editing is not.

**Independent verification:** Followed the profile request through the client API method, profile page, and `/api/auth/profile` handler. Inspected the JWT middleware and application route filters to confirm that protected routes verify the token and scope application operations to the authenticated user's ID. This activity records source review; runtime API checks are documented separately under Activity 5.

**Outcome:** The API's ownership filters passed local checks; a request for another user's record is not allowed to read or change it.

### Activity 5 — Comprehensive Bug Fixing, Security Review, and Final Audit

**Objective:** Review the assembled application for reproducible bugs across validation, authorization, frontend state, MongoDB handling, and production compatibility.

**Code0 assistance:** Helped review source paths, identify edge cases, reason through fixes, and organize the final verification. The changes below were implemented in the repository and checked locally; the audit did not deploy changes.

**Code/files and implementation:**

- `server/src/routes/auth.js`: validates object-shaped signup/login requests, bounds profile input, and enforces bcrypt's 72-byte limit for newly registered passwords.
- `server/src/routes/applications.js`: allowlists create/update fields; validates dates, URLs, notes, and empty updates; escapes search expressions; and excludes withdrawn applications from the response-rate denominator.
- `server/src/index.js`: returns appropriate errors for malformed/oversized JSON, uses generic validation responses, restricts error logging to non-secret metadata, and binds to the host/port expected by Render.
- `server/package.json` and `server/package-lock.json`: upgraded Mongoose and set a compatible Node.js engine range after reviewing the MongoDB driver dependency advisory.
- `client/src/api.js` and `client/src/App.jsx`: clears expired sessions on protected 401 responses, handles mobile navigation state, implements Ctrl/Command+K search, and supports consistent date handling.
- `client/src/ProfilePage.jsx` and `client/src/AuthPage.jsx`: use timezone-stable date labels and remove unused authentication-page state.

**Independent verification:** Ran the Vite production build, backend JavaScript syntax checks, `npm audit --omit=dev` in both app packages, and `git diff --check`. Local API checks used a disposable MongoDB database and covered root/health responses, registration, login, validation, protected access, application CRUD, and user data isolation. The live frontend/backend were checked read-only before these changes; the updated code was not tested in production. Browser automation did not initialize, so browser console and visual responsive checks are not claimed.

**Outcome:** The audited source builds locally, backend source parses, and production dependency audits report no vulnerabilities. These checks do not replace a deployed verification or browser-based UI test.

## Code0 development approach

Code0 assisted with reviewing existing code, understanding the MERN request flow, identifying possible validation and security gaps, and reasoning through API and frontend/backend behavior. Project changes were checked against source and verified with builds or local API checks where noted. Code0 is a development aid; it did not independently create the entire project.

## Verification and limitations

- Frontend production build: `npm run build --prefix client` — passed during local verification.
- Backend syntax: `node --check` for JavaScript files in `server/src` — passed.
- Dependency audit: `npm audit --omit=dev` in `client/` and `server/` — zero reported vulnerabilities in each.
- Local API integration checks against a disposable local MongoDB database covered authentication, validation, CRUD, owner isolation, health, and dashboard calculations.
- No automated test script is defined in the package manifests.
- Browser UI automation and responsive visual checks were not completed in this audit run.
- The profile page is read-only; profile editing is not currently implemented.
- Help & Feedback prepares and copies text only; feedback is not transmitted or persisted.
- The frontend stores the JWT in `sessionStorage`; this limits its lifetime to the browser tab session but is still accessible to scripts running on the page.
- Render may take longer to respond after its free web service has been inactive.

### Possible future improvements

- Add automated backend and frontend test coverage.
- Add profile editing if needed.
- Add a real feedback endpoint or service only after a destination is configured.
- Expand dashboard analytics and notifications.
