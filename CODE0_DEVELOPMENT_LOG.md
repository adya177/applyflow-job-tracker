# Code0 Development Activity Log

> **Status: pending real Code0 sessions.** Code0 was not used during the implementation recorded in this repository. Do not submit the suggested activities below as completed work. Perform the tasks in the Code0 VS Code extension, then replace each placeholder with what actually happened and what you independently checked.

This log is provided to make the assessment requirement easy to complete accurately. Record the date and retain the real prompt, verification, and outcome for each activity.

## Activity 1 — Review the application architecture

- **Code0 prompt/task:** Ask Code0 to explain how the React client calls the Express API and how an application is associated with the signed-in user.
- **What I independently verified:** `[After the Code0 session, inspect the named client API helper, auth middleware, and application routes. Record the files and behavior you checked.]`
- **Outcome/change:** `[Record whether the explanation was correct and any code or documentation change you made.]`
- **Date:** `[YYYY-MM-DD]`

## Activity 2 — Review signup validation and password handling

- **Code0 prompt/task:** Ask Code0 to review signup validation, username/email uniqueness, and password hashing; request suggestions for missing edge cases.
- **What I independently verified:** `[Check the signup route and user model. Confirm invalid input is rejected, passwords are hashed, and the response excludes the hash.]`
- **Outcome/change:** `[Record the specific issue found and the change made, or state that no code change was needed.]`
- **Date:** `[YYYY-MM-DD]`

## Activity 3 — Improve the application form experience

- **Code0 prompt/task:** Ask Code0 to review the add/edit application form for validation and accessible error messages on desktop and mobile.
- **What I independently verified:** `[Submit valid and invalid form data, check the server response, and inspect the rendered form at a narrow viewport.]`
- **Outcome/change:** `[Record the actual UI or validation changes and the behavior you confirmed.]`
- **Date:** `[YYYY-MM-DD]`

## Activity 4 — Debug profile and per-user application access

- **Code0 prompt/task:** Ask Code0 to help trace the profile request and verify that a user cannot read or change another user's applications.
- **What I independently verified:** `[Use two test accounts and confirm each profile only lists its own applications; try an unauthenticated request and confirm it is rejected.]`
- **Outcome/change:** `[Record the actual debugging result and any code change made.]`
- **Date:** `[YYYY-MM-DD]`

## Submission note

Replace every bracketed field only after completing the corresponding Code0 activity. Keep 3–5 activities that genuinely occurred and describe your own verification; remove unused suggestions before submitting the repository.
