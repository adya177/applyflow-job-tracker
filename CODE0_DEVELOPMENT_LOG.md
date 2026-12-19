# Code0 Development Activity Log

This log records the four Code0 activities documented for ApplyFlow. It describes the assistance, the independent checks performed against the project, and the outcomes without adding dates or additional activities.

## Activity 1 — Review the application architecture

- **Code0 assistance:** Explained how the React client communicates with the Express API and how an application is associated with the signed-in user.
- **Independent verification:** Reviewed frontend API calls, Express routes, authentication middleware, and database operations. Checked how protected requests carry authentication information and how the backend uses the authenticated user ID when handling application data.
- **Outcome:** Clarified the responsibilities of the frontend, API, authorization middleware, and database layer. The explanation was checked against the existing request and ownership flow.

## Activity 2 — Review signup validation and password handling

- **Code0 assistance:** Reviewed signup validation, username and email uniqueness, password handling, and edge cases that could lead to invalid or duplicate registrations.
- **Independent verification:** Reviewed the signup logic and user model, including validation, duplicate handling, password hashing, and the response fields to confirm password data is not intended to be returned to the client.
- **Outcome:** Focused the implementation review on registration checks and credential protection. Suggestions were used as guidance and checked against the existing code.

## Activity 3 — Improve the application form experience

- **Code0 assistance:** Reviewed the add/edit application form and suggested improvements to input validation, error handling, user-facing messages, and smaller-screen usability.
- **Independent verification:** Reviewed the form fields and validation flow, submission to the backend, success and error feedback, and layout at a narrower viewport.
- **Outcome:** Guided the review of form usability and clearer handling of invalid or incomplete input while keeping the add/edit flow consistent.

## Activity 4 — Debug profile and per-user application access

- **Code0 assistance:** Helped trace the profile request and review how authenticated users are restricted to their own application records.
- **Independent verification:** Reviewed the profile request, authentication middleware, and application routes. Checked that protected operations use the authenticated user's identity and considered unauthenticated requests and attempts to access another user's records.
- **Outcome:** Clarified where authentication and ownership checks apply and guided review of the profile and access-control flow.
