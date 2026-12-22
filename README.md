# DriveEase - Vehicle Rental System

A full-stack MERN (MongoDB, Express, React, Node.js) Vehicle Rental System built with TypeScript, secure JWT cookie authentication, server-side Indian Rupee (₹) pricing, double-booking prevention, and an admin management dashboard.

---

## Features

### Public & Customer Features
- **Vehicle Search & Filtering:** Search by vehicle name or brand, filter by vehicle type (`car`, `bike`, `scooter`), fuel type, transmission, rupee price ranges, and date-range availability, with server-side pagination.
- **Live Pricing & Booking:** Interactive date selection with server-calculated rental duration and total price in Indian Rupees (₹).
- **Double-Booking Prevention:** Automatically rejects reservations that overlap with active `pending` or `confirmed` bookings on the same vehicle.
- **Booking Management:** View personal booking history with status badges and cancel upcoming bookings prior to their start date.
- **User Profile:** Update contact details and change passwords securely.

### Admin Features
- **Analytics Dashboard:** Overview of total users, fleet vehicles, bookings, revenue in ₹, and status breakdown charts.
- **Fleet Management (CRUD):** Add, edit, toggle availability, and delete vehicles (deletion blocked if active bookings exist).
- **Booking Moderation:** Filter all bookings by status and `confirm`, `reject`, or `complete` reservations.
- **User Directory:** Read-only view of registered accounts.

### Security Highlights
- Password hashing using `bcryptjs` (12 salt rounds) with strong password validation.
- JWT stored in `httpOnly` cookies (`Secure` and `SameSite=None` in production for cross-origin deployments; `SameSite=Lax` in development).
- Strict `zod` schema validation on request bodies, parameters, and query strings.
- `helmet` security headers, `express-mongo-sanitize` NoSQL injection protection, request size limiting, and `express-rate-limit` brute-force protection.
- Strict CORS restricted to the configured frontend origin with credentials enabled, plus `trust proxy` enabled in production.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Node.js, Express, TypeScript, Mongoose |
| **Database** | MongoDB (local or MongoDB Atlas) |
| **Frontend** | React 18, TypeScript, Vite, React Router, Axios, Tailwind CSS, Lucide Icons |
| **Security & Validation** | JWT (`jsonwebtoken`), `bcryptjs`, `zod`, `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `cookie-parser` |
| **Testing** | Vitest |

---

## Environment Variables

Configure these variables in `.env` locally (never commit `.env` files) or in your hosting provider's environment settings:

### Server (`/server`)
- `PORT`
- `NODE_ENV`
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLIENT_URL`
- `ADMIN_NAME` *(required when running the seed script)*
- `ADMIN_EMAIL` *(required when running the seed script)*
- `ADMIN_PASSWORD` *(required when running the seed script)*
- `ADMIN_PHONE` *(optional admin phone for the seed script)*

### Client (`/client`)
- `VITE_API_URL`

---

## Setup Steps

### Prerequisites
- Node.js (v18+ or v20+)
- MongoDB (local instance or MongoDB Atlas cluster)

### 1. Backend Setup
```bash
cd server
cp .env.example .env
# Fill in all required values in server/.env
npm install
npm run seed   # Optional: creates admin account and initial 40+ vehicles
npm test       # Run Vitest unit tests
npm run build  # Compile TypeScript to dist/
npm run dev    # Start development server (or `npm start` for production dist/)
```

### 2. Frontend Setup
```bash
cd client
cp .env.example .env
# Set VITE_API_URL in client/.env to your backend /api URL
npm install
npm run build  # Build production bundle into dist/
npm run dev    # Start Vite development server
```

---

## Deploying to Render

### 1. Backend (Render Web Service)
- **Root Directory:** `server`
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (and `ADMIN_*` if running `npm run seed` via Render Shell)

### 2. Frontend (Render Static Site)
- **Root Directory:** `client`
- **Build Command:** `npm install --include=dev && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:** `VITE_API_URL` (pointing to your Render backend `/api` URL)
- **Rewrite Rule (for React Router SPA):** Source `/*` → Destination `/index.html` (Rewrite)

---

## API Endpoints (Prefix `/api`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check endpoint |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user and set `httpOnly` cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user session |
| `GET` | `/api/vehicles` | Public | List, search, filter, and paginate vehicles |
| `GET` | `/api/vehicles/:id` | Public | Get single vehicle details |
| `POST` | `/api/vehicles` | Admin | Create a new vehicle |
| `PUT` | `/api/vehicles/:id` | Admin | Update a vehicle |
| `DELETE` | `/api/vehicles/:id` | Admin | Delete a vehicle (blocked if active bookings exist) |
| `POST` | `/api/bookings` | Authenticated | Create a booking (server-side overlap check & ₹ pricing) |
| `GET` | `/api/bookings/my` | Authenticated | Get logged-in user's bookings |
| `PATCH` | `/api/bookings/:id/cancel` | Owner / Admin | Cancel an upcoming booking |
| `GET` | `/api/bookings` | Admin | List all bookings with optional status filter |
| `PATCH` | `/api/bookings/:id/status` | Admin | Confirm, reject, or complete a booking |
| `GET` | `/api/users` | Admin | List all registered users |
| `PATCH` | `/api/users/me` | Authenticated | Update own profile or password |
| `GET` | `/api/admin/stats` | Admin | Get dashboard analytics and revenue summary |
