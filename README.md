# Alumni Portal — Alumni Management System

A full-stack MERN application that connects a college's students, alumni, and administrators. Alumni and students can build profiles, network, attend events, and share success stories, while admins approve accounts, manage events, and monitor engagement through reporting dashboards.

## Features

- **Authentication & accounts**
  - JWT-based login (short-lived access token + httpOnly refresh cookie)
  - Registration with role selection (`admin`, `alumni`, `student`)
  - Alumni accounts require admin approval before they can log in
  - Forgot / reset password via emailed token link (Nodemailer)
  - Change password while logged in
  - Account blocking by admins
- **Profiles**
  - Separate `AlumniProfile` (graduation year, degree, company, job title, skills, achievements, LinkedIn) and `StudentProfile` (student ID, course, department, interests) schemas
  - Avatar upload
- **Networking**
  - Send / accept / reject / cancel alumni connection requests
- **Events**
  - Admins create, update, and delete events (with audience targeting: all / alumni / student)
  - Users browse events and register; users can view their own registrations
- **Stories**
  - Alumni and admins can publish, edit, and delete success stories
- **Notifications**
  - In-app notifications with read/unread state; admins can broadcast notifications
- **Admin reporting**
  - Dashboard overview (user counts, pending approvals, event/registration/connection/story totals)
  - Alumni breakdowns by department and graduation year
  - Event registration report
- **Security middleware**: Helmet, CORS allow-list, rate limiting (general API + stricter auth endpoints), express-validator input validation

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB via Mongoose |
| Auth | JSON Web Tokens (access + refresh), bcrypt password hashing |
| Email | Nodemailer (SMTP) |
| Other | Helmet, express-rate-limit, express-validator, cookie-parser, CORS |

## Project Structure

```
alumni-portal-updated/
├── backend/
│   ├── server.js                 # Express app entry point
│   ├── config/db.js              # (Mongo connection helper)
│   ├── controllers/
│   │   ├── authController.js      # register, login, forgot/reset/change password
│   │   ├── userController.js      # profile CRUD, approvals, blocking, avatar
│   │   ├── eventController.js     # event CRUD + registration
│   │   ├── networkController.js   # connection requests
│   │   ├── notificationController.js
│   │   ├── storyController.js
│   │   └── reportController.js    # admin dashboard/report stats
│   ├── middleware/
│   │   ├── authMiddleware.js      # protect() — verifies JWT, loads req.user
│   │   ├── roleMiddleware.js      # authorize(...roles)
│   │   └── validationMiddleware.js
│   ├── models/                    # Mongoose schemas: User, AlumniProfile,
│   │                               # StudentProfile, Connection, Event,
│   │                               # EventRegistration, Notification, Story
│   ├── routes/                    # one router per resource, mounted under /api
│   ├── validators/                # express-validator rule sets per resource
│   ├── utils/
│   │   ├── token.js               # JWT access/refresh token generation
│   │   └── email.js               # Nodemailer wrapper
│   ├── mongodb-import/            # sample seed data (JSON) + import notes
│   └── .env                       # environment configuration
└── frontend/
    ├── src/
    │   ├── App.jsx                 # routes + role-based route guards
    │   ├── api/api.js              # Axios instance
    │   ├── context/
    │   │   ├── AuthContext.jsx     # auth state, token storage
    │   │   └── NotificationContext.jsx
    │   ├── components/             # AppShell, Pagination, Icon, EmptyState
    │   └── pages/                  # Home, Login, Register, Forgot/Reset Password,
    │                                # Dashboard, Profile, Network, Events, Stories,
    │                                # AlumniDirectory, Admin, ChangePassword
    └── vite.config.js
```

## API Overview

All routes are mounted under `/api` and (unless noted) require a `Bearer` access token via `protect` middleware. Admin-only routes additionally require `authorize("admin")`.

| Resource | Routes |
|---|---|
| **Auth** (`/api/auth`) | `POST /register`, `POST /login`, `POST /forgot-password`, `POST /reset/:token`, `POST /change-password` |
| **Users** (`/api/users`) | `GET /me`, `PUT /me`, `PUT /me/avatar`, `GET /pending` (admin), `GET /`, `GET /alumni/:id`, `GET /student/:id`, `GET /:id`, `PUT /approve/:id` (admin), `PUT /block/:id` (admin), `DELETE /:id` (admin) |
| **Events** (`/api/events`) | `GET /`, `GET /my`, `GET /:id`, `POST /` (admin), `PUT /:id` (admin), `DELETE /:id` (admin), `POST /register` |
| **Network** (`/api/network`) | `GET /`, `POST /send`, `PUT /accept/:id`, `PUT /reject/:id`, `DELETE /:id` |
| **Stories** (`/api/stories`) | `GET /`, `GET /:id`, `POST /` (alumni/admin), `PUT /:id` (alumni/admin), `DELETE /:id` (alumni/admin) |
| **Notifications** (`/api/notifications`) | `GET /`, `POST /` (admin), `PUT /read-all`, `PUT /:id/read` |
| **Reports** (`/api/reports`) | `GET /overview` (admin), `GET /events` (admin) |

## User Roles

| Role | Notes |
|---|---|
| `admin` | Manages users, events, notifications; views reports; approves/blocks alumni |
| `alumni` | Requires admin approval before first login; can network, post stories, register for events |
| `student` | Immediate access; can browse the alumni directory and register for events |

## Requirements

- Node.js 18+
- MongoDB (local instance or Atlas)
- An SMTP account for password-reset emails (e.g. Gmail with an app password)

## Setup

### 1. Backend

```bash
cd alumni-portal-updated/backend
npm install
```

Create/update `.env` in `backend/`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/alumni_DBB

JWT_SECRET=replace-with-a-strong-secret
JWT_REFRESH_SECRET=replace-with-a-different-strong-secret

FRONTEND_URL=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@example.com
SMTP_PASS=your-smtp-app-password
EMAIL_FROM="Alumni Portal <your-email@example.com>"
```

> ⚠️ The `.env` committed in this repo contains real-looking secrets and an SMTP app password. **Rotate/replace these before deploying or open-sourcing the project**, and add `.env` to `.gitignore` going forward.

Run the backend:

```bash
npm run dev     # nodemon, auto-restarts on change
# or
npm start       # plain node
```

The API will be available at `http://localhost:5000` (health check: `GET /`).

### 2. Frontend

```bash
cd alumni-portal-updated/frontend
npm install
npm run dev
```

Vite will serve the app at `http://localhost:5173` by default. Make sure `CORS_ORIGIN`/`FRONTEND_URL` on the backend match the URL you use.

### 3. Seed data (optional)

`backend/mongodb-import/` contains sample JSON documents for `users`, `studentProfiles`, `alumniProfiles`, and `stories`, plus a short `README.md` with import order and notes. Every seeded user shares the password `Password123!`. Import `users.json` first so that `userId` references in the other files resolve correctly.

## Notes

- Access tokens are short-lived (15 min); the refresh token lives in an httpOnly cookie (7 days).
- Rate limits are relaxed by default outside `NODE_ENV=production` (10,000 general requests / 200 auth requests per 15 min) and tightened in production (300 / 20).
- CORS only allows origins listed in `CORS_ORIGIN` (comma-separated) or the default local dev ports.

## License

No license specified. Add one if you plan to distribute or open-source this project.
