# ApplyFlow — Job Application Tracker

ApplyFlow is a full-stack job application tracker for organizing applications, following hiring progress, and keeping profile details in one place. It is built with the MERN stack and is deployed at the links below.

## Live application

- **Frontend:** [https://applyflow-job-tracker-five.vercel.app](https://applyflow-job-tracker-five.vercel.app)
- **Backend API:** [https://applyflow-api-ll7e.onrender.com](https://applyflow-api-ll7e.onrender.com)
- **Health check:** [https://applyflow-api-ll7e.onrender.com/api/health](https://applyflow-api-ll7e.onrender.com/api/health)

## Features

- Dashboard totals, response rate, status counts, and upcoming follow-ups.
- Create, edit, search, filter, sort, and delete job applications.
- Username and password registration and login.
- Profile with name, email, college, skills, CGPA, LinkedIn URL, and application history.
- Per-account application access, responsive pages, loading and error feedback.
- Server-side input validation and MongoDB persistence.

## Technology

- **Frontend:** React 18, Vite, Lucide React
- **Backend:** Node.js, Express 4
- **Database:** MongoDB with Mongoose 8
- **Authentication:** JSON Web Tokens (jsonwebtoken) and bcryptjs
- **Hosting:** Vercel (frontend), Render (API)

## Architecture

The client/ directory contains the React single-page application. Its API client sends JSON requests to the Express API and includes the signed-in user's bearer token for protected routes. VITE_API_URL selects the API base URL.

The server/ directory contains the Express API, route handlers, JWT middleware, and Mongoose models. The User model stores profile fields and a password hash. The Application model stores the company, role, status, dates, URL, notes, and owning user ID. Every application query is scoped to the authenticated user's ID.

## Database and security

The backend connects to MongoDB through MONGODB_URI. In production, set it to a managed MongoDB connection string in the hosting provider's environment settings. Do not commit a real connection string.

Passwords are hashed with bcrypt before persistence and the password hash is excluded from normal user queries. Authentication tokens are signed using JWT_SECRET and expire after seven days. The API exits at startup if JWT_SECRET is missing. Protected application and profile routes require a valid bearer token. The frontend currently stores the token in sessionStorage, so it is scoped to the browser tab session. Configure CLIENT_ORIGIN to the exact frontend origin to restrict cross-origin API access.

## Local setup

Requirements: Node.js and npm, plus a MongoDB instance available locally or through a managed connection string.

1. Clone the repository and install the root development runner and app dependencies:
   npm install
   npm install --prefix server
   npm install --prefix client
2. Copy server/.env.example to server/.env. Set MONGODB_URI to your development database and replace JWT_SECRET with a long random value.
3. Create client/.env with the local API URL shown below (or copy client/.env.example).
4. Start both services from the repository root with npm run dev. The Vite client defaults to port 5173 and the API to port 5000.

For a production client build, run npm run build --prefix client. For the API, run npm start --prefix server after setting its environment variables.

### Environment variables

Use placeholders in documentation only. Put actual values in untracked local .env files or the hosting provider's encrypted environment settings.

| Variable | Used by | Description | Example |
| --- | --- | --- | --- |
| MONGODB_URI | Backend | MongoDB connection string. Required for the intended database in production; the server otherwise defaults to local MongoDB. | mongodb://127.0.0.1:27017/applyflow |
| JWT_SECRET | Backend | Secret used to sign and verify authentication tokens; the API exits at startup if it is missing. | replace-with-a-long-random-secret |
| CLIENT_ORIGIN | Backend | Allowed browser origin for CORS. | http://localhost:5173 |
| PORT | Backend | HTTP port; hosting platforms provide this value. | 5000 |
| VITE_API_URL | Frontend | API base URL, including the /api prefix. | http://localhost:5000/api |

Do not add real credentials to source code, GitHub, frontend environment variables, or logs. The MongoDB URI and JWT secret belong only in backend environment settings.

## API

All request and response bodies use JSON. Protected endpoints require Authorization: Bearer <token>. Errors use an error object; successful results are returned in a data object.

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| GET | / | No | Returns the ApplyFlow API running status message. |
| GET | /api/health | No | Reports API status and MongoDB connection state. |
| POST | /api/auth/signup | No | Validates registration details, creates an account, and returns a token and safe user profile. |
| POST | /api/auth/login | No | Checks username and password, then returns a token and profile. |
| GET | /api/auth/me | Yes | Returns the authenticated user's profile. |
| GET | /api/auth/profile | Yes | Returns the user's profile and application history. |
| GET | /api/applications | Yes | Lists the user's applications; supports status and search query parameters. |
| GET | /api/applications/dashboard | Yes | Returns totals, status counts, response rate, and upcoming follow-ups. |
| GET | /api/applications/:id | Yes | Retrieves one application owned by the authenticated user. |
| POST | /api/applications | Yes | Creates an application for the authenticated user. |
| PATCH | /api/applications/:id | Yes | Updates an application owned by the authenticated user. |
| DELETE | /api/applications/:id | Yes | Deletes an application owned by the authenticated user. |

Application statuses are Wishlist, Applied, Interviewing, Offer, Rejected, and Withdrawn.

## Screenshots

### Dashboard

![ApplyFlow dashboard](docs/screenshots/applyflow-dashboard.png)

### Empty dashboard

![ApplyFlow dashboard empty state](docs/screenshots/dashboard-empty-state.jpg)

### Dashboard summary

![ApplyFlow dashboard summary with an application](docs/screenshots/dashboard-summary.jpg)

### Applications list

![ApplyFlow applications list](docs/screenshots/applications-list.jpg)

### Add application form

![ApplyFlow add application form](docs/screenshots/add-application-form.jpg)

## Verification and known limitations

- Frontend production build: npm run build --prefix client.
- Backend syntax check: node --check server/src/index.js (repeat for other backend source files as needed).
- No automated test script is currently defined in the package manifests. The API can be checked locally through /api/health and the endpoints above.
- Render's free web services may spin down when idle, which can make the first request slower. Check the current hosting plan for its availability and persistence guarantees.
- The current frontend stores authentication tokens in sessionStorage; signing out or closing the tab ends that browser session.

## Code0 development activity summary

The development log documents four activities: tracing the client/API and user-ownership architecture; reviewing signup validation and password handling; improving the application form experience; and debugging profile and per-user application access. For each activity it records what Code0 assisted with, what was independently checked against the code, and the reported outcome. See [CODE0_DEVELOPMENT_LOG.md](CODE0_DEVELOPMENT_LOG.md).
