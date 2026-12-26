# CodeZero Usage and Activity Documentation

**Project:** LeaveEase – Smart Leave Management System

**Technology:** MERN Stack

**Tool Used:** CodeZero (VS Code)

## Activity 1: Reviewing the Leave Application Backend

**File reviewed:** `server/routes/leaveRoutes.js`

**Objective:** To check how the leave application process works and whether the validations, leave-day calculation, balance checking, and overlapping leave requests were handled properly.

**How CodeZero helped:**

- Checked the required fields and date validation.
- Reviewed how the total number of leave days was calculated.
- Pointed out possible problems when multiple leave requests are submitted around the same time.
- Highlighted a few possible issues with date formats and user inputs.

**My verification:** I went through the existing code and checked the points suggested by CodeZero, especially how multiple pending leave requests could affect the leave balance.

**Outcome:** I understood some possible issues in the leave application process and identified areas that could be improved.

## Activity 2: Reviewing Admin Authentication and Leave Approval

**File reviewed:** `server/routes/adminRoutes.js`

**Objective:** To review how admin access is checked and how leave requests are approved or rejected.

**How CodeZero helped:**

- Checked the JWT authentication and admin role verification.
- Reviewed the leave approval and rejection process.
- Pointed out possible issues if two admins try to approve requests at the same time.
- Highlighted some problems related to notifications and invalid IDs.

**My verification:** I went through the admin routes and checked the suggestions to understand how authentication, approval, and error handling were working.

**Outcome:** I got a better understanding of the admin-side functionality and the areas where additional validation could be useful.

## Activity 3: Checking the Updated Admin Routes

**File reviewed:** `server/routes/adminRoutes.js`

**Objective:** To check the improvements made to the admin routes, especially authentication and invalid ID handling.

**How CodeZero helped:**

- Checked whether the authorization token followed the Bearer format.
- Reviewed the handling of invalid leave, employee, and admin IDs.
- Checked the overlap validation before approving leave.
- Reviewed leave balance checking and notification error handling.
- Pointed out some remaining issues related to simultaneous approvals and notification retries.

**My verification:**

- Tested an invalid leave application ID.
- Tested an invalid employee ID while promoting an employee.
- Tested an invalid admin ID while demoting an admin.
- Checked that a request without the Bearer prefix was rejected.
- Reviewed the overlap validation and notification failure handling in the code. However, I could not independently test these two scenarios.

**Outcome:** The invalid ID and authentication checks worked as expected during testing. I also understood some limitations that could be addressed in the future.

## Activity 4: Reviewing the Complete Project

**Scope:** Frontend, backend, routes, models, authentication, and project structure.

**Objective:** To review the complete application and check whether it was ready for GitHub submission.

**How CodeZero helped:**

- Reviewed the main features available for employees and admins.
- Checked the authentication, validation, and overall project structure.
- Pointed out that a root `.gitignore` file and project README were missing.
- Highlighted possible issues related to session handling, API configuration, notifications, and simultaneous approvals.
- Suggested some additional tests before submitting the project.

**My verification:**

- Created a root `.gitignore` file.
- Checked that `server/.env` and `server/makeAdmin.js` were ignored by Git.
- Created a README file for the project.
- Went through the suggestions and checked which improvements were needed.

**Outcome:** The project structure was improved, and the README and `.gitignore` files were added before uploading the project to GitHub.

## Activity 5: Fixing Frontend ESLint Issues

**Files modified:**

- `client/src/AdminDashboard.jsx`
- `client/src/App.jsx`
- `client/src/ApplyLeave.jsx`
- `client/src/Dashboard.jsx`
- `client/src/Notifications.jsx`

**Objective:** To fix the ESLint errors and warnings in the frontend without changing the existing design or functionality.

**How CodeZero helped:**

- Removed unused variables from catch blocks while keeping the error handling.
- Made some changes to asynchronous data loading in React effects.
- Fixed issues related to React Hooks dependencies and state updates.
- Ran the lint command after making the changes.

**My verification:**

- Ran `npm run lint` and checked that there were no errors or warnings.
- Ran `npm run build` and confirmed that the production build was successful.
- Opened the application in the browser and checked whether it was working.
- Tested the employee dashboard, leave application, admin dashboard, leave approval and rejection, balance updates, and notifications.

**Outcome:** The lint check and production build completed successfully. I also tested the main employee and admin features to make sure they were working properly.

## Conclusion

I used CodeZero at different stages of the LeaveEase project to review the code, find possible issues, and fix some frontend problems. I also checked its suggestions myself and tested the application to make sure the important features were working.

Working on this project helped me understand how AI coding tools can be useful during development, but also why it is important to review their suggestions and test the code independently.