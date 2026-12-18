# Sweety – Blood Glucose Tracker

A full-stack web application to record, manage, and monitor daily blood glucose readings.

## Features

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Add, view, edit, and delete glucose readings
- Separate user data access
- Validate glucose values between 40 and 600 mg/dL
- Prevent duplicate readings for the same date and time slot
- Daily glucose report
- Month-to-date report
- Previous-month report
- Glucose summary with highest, lowest, and average values

## Technologies Used

### Frontend
- React.js
- JavaScript
- Axios
- React Router
- Recharts
- CSS

### Backend
- Node.js
- Express.js
- PostgreSQL
- JWT Authentication
- bcrypt

## Project Structure

```text
sweety-glucose-tracker/
├── client/
│   └── src/
├── server/
│   ├── config/
│   ├── routes/
│   ├── schema.sql
│   ├── seed.js
│   ├── authMiddleware.js
│   ├── index.js
│   ├── package.json
│   └── .env.example
├── screenshots/
├── .gitignore
├── README.md
└── sweety video.mp4
```

## Requirements

- Node.js
- npm
- PostgreSQL
- Git

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/deepikagovindh/sweety-blood-glucose-tracker.git
cd sweety-blood-glucose-tracker
```

### 2. Set Up the Database

- Create a PostgreSQL database named `sweety_db`.
- Open the database in pgAdmin.
- Open Query Tool and execute the SQL statements from `server/schema.sql`.
- Configure your PostgreSQL credentials in the backend `.env` file.

### 3. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Add your local PostgreSQL credentials and a secure JWT secret.

### 4. Insert Sample Data (Optional)

Run the seed script to insert a demo user and sample glucose readings.

```bash
npm run seed
```

Demo login:

- Email: `demo@sweety.com`
- Password: `Demo@12345`

### 5. Start the Backend

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 6. Set Up the Frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Login |
| GET | /api/readings | Get user's readings |
| POST | /api/readings | Add a reading |
| PUT | /api/readings/:id | Update a reading |
| DELETE | /api/readings/:id | Delete a reading |
| GET | /api/reports/daily | Daily report |
| GET | /api/reports/month-to-date | Current month report |
| GET | /api/reports/previous-month | Previous month report |

## Validation Rules

- Glucose value must be a whole number between 40 and 600 mg/dL.
- Only one reading is allowed per date and time slot.
- Future dates are not allowed.
- Each user can access only their own readings.

## Screenshots

Project screenshots are available in the [Screenshots Folder](https://github.com/deepikagovindh/sweety-blood-glucose-tracker/tree/main/screenshots).

## Demo Video

[View or download the project demo video](https://github.com/deepikagovindh/sweety-blood-glucose-tracker/raw/refs/heads/main/sweety%20video.mp4).

GitHub may download the video instead of displaying it in the browser.

## Running the Application

Start the backend and frontend in separate terminals, then open:

`http://localhost:5173`

## Author

Deepika G
