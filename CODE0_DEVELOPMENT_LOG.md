# Code0 Development Activity Log

This log describes the four ways Code0 assisted during ApplyFlow development, the code checks performed independently, and the outcome of each activity.

## Activity 1 — Review the application architecture

- **Code0 assistance:** Helped trace how the React interface sends requests to the Express API and how the signed-in user's identity follows a protected request through the backend to MongoDB. It also helped clarify the separate responsibilities of the frontend API client, Express routes, JWT middleware, and database models.
- **Independent verification:** I followed the request handling in client/src/api.js, the route registration in server/src/index.js, the token checks in server/src/middleware/requireAuth.js, and the user-scoped queries in server/src/routes/applications.js. I checked that the client sends its bearer token and that application operations use the authenticated user's ID.
- **Outcome:** I gained a clearer end-to-end view of the application architecture and verified how authentication connects a user's requests to only that user's application records.

## Activity 2 — Review signup validation and password handling

- **Code0 assistance:** Helped review registration requirements and edge cases, including invalid usernames or email addresses, duplicate usernames or email addresses, short passwords, and handling credentials safely.
- **Independent verification:** I checked server/src/routes/auth.js and server/src/models/User.js. The signup route normalizes username and email, validates required profile fields and password length, checks for duplicate accounts, hashes passwords with bcrypt, and creates a signed token. The user model marks passwordHash as excluded from normal queries, and the response helper returns profile fields without the password hash.
- **Outcome:** I used the review to focus on validation, duplicate handling, password storage, and safe responses. I checked these safeguards against both the route implementation and the user schema.

## Activity 3 — Improve the application form experience

- **Code0 assistance:** Helped review the add and edit application flow, including required fields, URL input, validation feedback, save errors, and usability on smaller screens.
- **Independent verification:** I reviewed the form and submission logic in client/src/App.jsx, the create and update requests in client/src/api.js, and the server-side validation in server/src/routes/applications.js. I checked the company and role requirements, status choices, date fields, URL scheme validation, field-level errors, saving state, and how API errors are shown in the form.
- **Outcome:** I clarified how client-side feedback and backend validation work together for both new and existing applications, and used the review to guide a consistent form experience.

## Activity 4 — Debug profile and per-user application access

- **Code0 assistance:** Helped trace how the profile page loads the signed-in user's information and application history, and how ownership is enforced when application records are read or changed.
- **Independent verification:** I followed the profile request through client/src/api.js, client/src/ProfilePage.jsx, and the /api/auth/profile handler in server/src/routes/auth.js. I also checked server/src/middleware/requireAuth.js and server/src/routes/applications.js to confirm that protected routes verify the token and that list, detail, update, and delete operations are scoped to the authenticated user's ID.
- **Outcome:** I verified where authentication and ownership checks occur in the profile and application flows, including how unauthenticated requests are rejected and records belonging to another account are not selected for an operation.
