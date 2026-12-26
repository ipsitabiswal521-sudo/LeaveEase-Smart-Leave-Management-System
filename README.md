# LeaveEase – Smart Leave Management System

## About the Project

LeaveEase is a web-based leave management application developed using the MERN stack. The main idea behind this project is to make the leave application and approval process easier for both employees and administrators.

Employees can apply for leave, check their available leave balance, and keep track of their application status. Administrators can view employee leave requests and approve or reject them through a separate dashboard.

I developed this project as part of my MERN Stack Internship Assignment.

## What Can You Do With LeaveEase?

### Employee Features

- Create an account and log in securely.
- Apply for Casual Leave, Sick Leave, and Earned Leave.
- View the total number of days for a leave application.
- Check available leave balance.
- View previous leave applications and their status.
- Receive notifications when an application is approved or rejected.
- Mark notifications as read.

### Admin Features

- Log in through the administrator account.
- View registered employees and administrators.
- Check all submitted leave applications.
- Approve or reject leave requests.
- Check leave balance before approving an application.
- Prevent overlapping leave applications.
- Promote employees to administrators.
- Remove administrator access from other administrators.

## Technologies Used

I used the following technologies to build this application:

- **React.js** – For developing the frontend.
- **Node.js** – For running the backend.
- **Express.js** – For creating backend APIs.
- **MongoDB** – For storing application data.
- **JavaScript** – For application logic.
- **CSS** – For styling the application.
- **JWT** – For user authentication.
- **bcryptjs** – For password hashing.

## Project Structure

```text
Smart leave management system/
│
├── client/          # React frontend
│
├── server/          # Node.js and Express backend
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── .gitignore
└── README.md
```

## How to Run the Project

Follow these steps to run LeaveEase on your local system.

### Requirements

- Node.js and npm
- MongoDB connection
- Git

### Step 1: Clone the Repository

```bash
git clone <your-github-repository-url>
cd "Smart leave management system"
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `server` folder and add your configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Replace the placeholder values with your own credentials. The `.env` file should not be uploaded to GitHub.

### Step 4: Start the Backend

From the server folder, run:

```bash
npm run dev
```

### Step 5: Install Frontend Dependencies

Open another terminal and navigate to the client folder:

```bash
cd client
npm install
```

### Step 6: Start the Frontend

```bash
npm run dev
```

Once the frontend starts, open the local URL displayed in the terminal.

## How the Application Works

1. An employee registers and logs in to the application.
2. The employee submits a leave application by selecting the leave type and dates.
3. The application calculates the leave duration and checks the available balance.
4. The administrator views the submitted request and approves or rejects it.
5. The employee can check the updated application status and receive a notification.

## Future Improvements

Some improvements that can be considered in future versions include:

- Adding yearly leave allocation and renewal.
- Improving notification retry handling.
- Handling simultaneous leave approvals more reliably.
- Supporting deployment with configurable API URLs.

## Conclusion

Building LeaveEase helped me understand how the frontend and backend work together in a MERN stack application. I also got practical experience with REST APIs, MongoDB, authentication, role-based access, and managing application data.

This project gave me an opportunity to apply the concepts I learned while developing a complete web application.