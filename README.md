# Finora – Expense Tracker

A full-stack personal expense tracker built with React, Redux Toolkit, Express, MongoDB and JWT authentication.

## Features
- Signup and login with bcrypt password hashing and JWT authentication
- User-specific transactions and savings goals
- Create, edit and delete income/expense transactions
- Automatic balance, income and expense summaries
- Analytics charts based on saved transactions
- Create, update and delete savings goals
- Responsive lavender/purple UI
- MongoDB persistence (no hard-coded demo transactions)

## Requirements
- Node.js 18+
- MongoDB Atlas account or local MongoDB
- npm

## 1. Configure MongoDB
Create a free MongoDB Atlas cluster, create a database user, and allow your IP address in Network Access.
Copy the connection string. Replace `<password>` with your database user's password.

## 2. Start the backend
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and set:
- `MONGO_URI` to your MongoDB connection string
- `JWT_SECRET` to a long random secret
- `PORT=5000`

Then run:

```bash
npm run dev
```

Backend runs at http://localhost:5000

## 3. Start the frontend
Open a second terminal in `frontend`:

```bash
npm install
```

Copy `.env.example` to `.env` (default API URL is already localhost).

Then run:

```bash
npm run dev
```

Open the local URL shown by Vite (usually http://localhost:5173).

## Important
- The ZIP does not contain your private MongoDB credentials. You must add your own `MONGO_URI` in `backend/.env`.
- `.env` files are ignored by Git. Never share your database password or JWT secret.
- Passwords are hashed on the backend. The frontend stores only the JWT token for the signed-in session.
- This is a development starter. Before public production deployment, use HTTPS, configure strict CORS, add rate limiting, backups, and review security settings.
