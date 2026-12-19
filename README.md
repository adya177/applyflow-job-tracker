# ApplyFlow — Job Application Tracker

A full-stack MERN application for organizing job applications, tracking interview progress, and remembering follow-ups.

## Features
- Dashboard totals, response rate, status breakdown, and upcoming follow-ups.
- Add, edit, search, filter, sort, and delete applications.
- Username/password signup and login, with a private profile and per-user application data.
- Profile page with name, email, college, skills, CGPA, LinkedIn, and application history.
- Responsive layout, interactive status updates, and clear loading/error/empty states.
- Server-side validation and MongoDB persistence.

## Stack and layout
React + Vite frontend; Express + Mongoose API; MongoDB database.

```text
client/src/App.jsx, AuthPage.jsx, ProfilePage.jsx, api.js, index.css
server/src/index.js, middleware/requireAuth.js, models/User.js, models/Application.js, routes/auth.js, routes/applications.js
```

## Run locally
1. Install Node.js. From `job-tracker/`, run `npm install`; then run `npm install` from `job-tracker/client/` and `job-tracker/server/`.
2. Copy `server/.env.example` to `server/.env`; set `MONGODB_URI` and replace `JWT_SECRET` with a long random secret (required for production).
3. Run `npm run dev` from the project root. Vite runs on port 5173 and the API on port 5000.

## Deploy (Render + Vercel)
1. Deploy the API on Render as a Node web service from this repository. Set **Root Directory** to `job-tracker/server`, **Build Command** to `npm install`, **Start Command** to `npm start`, and **Health Check Path** to `/api/health`.
2. Set Render environment variables: `MONGODB_URI` to a reachable MongoDB Atlas connection string, `JWT_SECRET` to a long random secret, and `CLIENT_ORIGIN` to the deployed Vercel origin (for example `https://applyflow-yourname.vercel.app`, with no trailing slash).
3. Deploy the frontend on Vercel from the same repository with **Root Directory** `job-tracker/client`. Use the Vite defaults (`npm run build`, output `dist`). Set `VITE_API_URL` to the Render API URL with `/api` appended, for example `https://applyflow-api.onrender.com/api`.
4. Redeploy both services after setting environment variables. Confirm the Render health check returns `{ "status": "ok", "database": "connected" }`, then test signup and login on the Vercel URL.

The Vercel rewrite keeps direct navigation and refreshes on `/profile` working. Do not commit production secrets or MongoDB credentials.

## API
Authentication: `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`, and `GET /api/auth/profile`. The protected routes use a bearer token.

Applications: `GET /api/applications`, `GET /api/applications/:id`, `POST /api/applications`, `PATCH /api/applications/:id`, `DELETE /api/applications/:id`, and `GET /api/applications/dashboard`. Application records are scoped to the authenticated user.

## Code0 development log
The [Code0 development activity log](CODE0_DEVELOPMENT_LOG.md) contains four suggested activities and verification fields. They are marked pending because Code0 was not used during the implementation recorded here. Complete and update the log only after carrying out the activities in the Code0 VS Code extension; do not submit suggested work as completed work.

## Limitations
Sessions are kept in browser session storage and expire after seven days. Reminder dates are shown in the app; notifications are not sent. Password recovery and profile editing are not included yet.
