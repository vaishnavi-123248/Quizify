# QUIZIFY – Programming Learning & Interactive Quiz Platform

A complete MERN-stack (MongoDB, Express.js, React.js, Node.js) interactive programming learning, automated assessment, analytics, and real-time live quiz platform styled in a Midnight Plum, Lavender, and Soft Peach theme.

## Key Features

- **Programming Courses (Java, Python, C, C++):** Structured Beginner, Intermediate, and Advanced tracks with curriculum topics, chapters, practice quizzes, and per-course student progress tracking.
- **Quiz Builder (1–20 Questions):** Strict frontend and backend validation enforcing 1–20 MCQs per quiz, 4 options, 1 correct answer, marks, duration, and instant availability toggling.
- **Dedicated Student Dashboard:** Personal metrics, My Courses, Available & Completed Quizzes, score trend chart, course progress bars, recent results, and student profile management.
- **Admin & Host Portals:** Admin manages courses, programming topics, quizzes, student/host accounts, and platform-wide results; Hosts create/edit quizzes, view student performance, and run Socket.IO live quizzes.

## Project Structure

```text
quizify/
├── backend/
│   ├── config/          # MongoDB connection (db.js)
│   ├── controllers/     # Auth, Quiz, Attempt, Leaderboard, Admin, Live controllers
│   ├── middleware/      # JWT protect/authorize & global error handling
│   ├── models/          # Mongoose schemas (User, Quiz, QuizAttempt, LiveSession, ActivityLog)
│   ├── routes/          # Express REST API routes
│   ├── tests/           # End-to-end API + Socket.IO integration tests
│   ├── utilities/       # JWT helpers, validation, Socket.IO live engine, seed script
│   ├── app.js           # Express application setup
│   ├── server.js        # HTTP + Socket.IO server entry point
│   └── .env.example     # Environment variable template
└── frontend/
    ├── src/
    │   ├── assets/      # Static assets
    │   ├── components/  # Navbar, Footer, Logo, QuizCard, StatCard, ProtectedRoute
    │   ├── context/     # AuthContext (JWT session & role helpers)
    │   ├── layouts/     # PublicLayout & responsive sidebar DashboardLayout
    │   ├── pages/       # Home, Auth, Library, Attempt, Results, Student/Host/Admin/Live pages
    │   └── services/    # Axios API client & Socket.IO client factory
    ├── index.html
    └── vite.config.js
```

## Prerequisites

- **Node.js** (v18+ recommended; verified with v24.16.0)
- **MongoDB** (either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on `mongodb://127.0.0.1:27017`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster connection string)

## Setup & Configuration

### 1. Configure Backend Environment

Create `backend/.env` from `backend/.env.example`:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and set `MONGO_URI`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/quizify
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 2. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Seed Sample Data (Optional, Recommended for Demo)

Once MongoDB is running and `MONGO_URI` is configured in `backend/.env`:

```bash
cd backend
npm run seed
```

This creates demo accounts (password: `password123`) and sample quizzes:
- **Student:** `student@quizify.edu`
- **Host (Teacher):** `host@quizify.edu`
- **Admin:** `admin@quizify.edu`

### 4. Launch Backend and Frontend

Open two terminals:

**Terminal 1 (Backend API + Socket.IO):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend Vite Dev Server):**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

## Running Automated Backend Tests

The backend integration suite uses `mongodb-memory-server` so you can verify all Mongoose schemas, JWT auth, quiz grading, leaderboard aggregation, admin APIs, and Socket.IO live quiz flows without needing an external MongoDB instance:

```bash
cd backend
npm test
```
