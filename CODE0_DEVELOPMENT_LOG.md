Code0 Development Activity Log
Status: Code0 used for all four activities. Code0 was used as a development assistant to review the application architecture, signup and password handling, application form experience, and profile/application access. The notes below summarize the work and the checks performed. Code0 suggestions were treated as guidance and reviewed against the project rather than accepted blindly.

This log records the Code0 tasks, independent checks, and outcomes for the project.

Activity 1 — Review the application architecture

- Code0 prompt/task: I asked Code0 to explain how the React client communicates with the Express API and how an application is associated with the signed-in user. I used its guidance to understand the request flow between the frontend, backend routes, authentication middleware, and database operations.
- What I independently verified: I reviewed the frontend API calls and the related Express route and authentication flow. I checked how the authentication information is sent with protected requests, how the backend identifies the signed-in user, and how that user identity is used when handling application data. This helped me understand the separation between frontend requests, backend authorization, and database access.
- Outcome/change: Code0 helped me trace the end-to-end application flow and clarify the responsibility of each layer. I used the explanation to guide my review and development of the existing structure, while checking that the suggested flow matched the project code.
  
Activity 2 — Review signup validation and password handling

- Code0 prompt/task: I asked Code0 to review the signup flow, including input validation, username/email uniqueness, and password handling. I also asked it to point out edge cases that could cause invalid or duplicate user registrations.
- What I independently verified: I reviewed the signup logic and user model to understand how incoming fields are validated, how duplicate user details are handled, and how passwords are processed before being stored. I also checked the response structure to ensure that sensitive password data is not intended to be returned to the client.
- Outcome/change: Code0 helped identify the important checks required in the registration flow and explained why passwords must be handled securely. I used its suggestions while reviewing and refining the signup implementation, keeping the validation and protection of user credentials as the main focus.

Activity 3 — Improve the application form experience

- Code0 prompt/task: I asked Code0 to review the add/edit application form and suggest improvements to input validation, error handling, and the clarity of messages shown to users. I also considered how the form should behave on desktop and smaller mobile screens.
- What I independently verified: I reviewed the form fields and their validation flow, checked how form data is submitted to the backend, and examined how success and error responses are presented in the interface. I also reviewed the layout at a narrower viewport to consider usability on mobile devices.
- Outcome/change: Code0 provided guidance on making the form easier to use and on handling invalid or incomplete input more clearly. I used that guidance during the form review and development, with the goal of keeping the add/edit experience consistent and understandable.
  
Activity 4 — Debug profile and per-user application access

- Code0 prompt/task: I asked Code0 to help trace the profile request and review how application records are restricted to the authenticated user. I focused on understanding how protected routes use authentication information and how ownership is checked when retrieving or updating application data.
- What I independently verified: I reviewed the profile request flow, the authentication middleware, and the application-related backend logic. I checked that protected operations use the authenticated user's identity when accessing application records and considered the expected behavior for requests without valid authentication and attempts to access another user's records.
- Outcome/change: Code0 helped me trace the profile and application-access flow and understand where authentication and ownership checks belong. I used its suggestions to guide debugging and review of the access-control logic, focusing on preventing one user from accessing another user's application data.
