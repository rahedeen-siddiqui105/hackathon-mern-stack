# Sahulat — سہولت

**One app for everyday services** | FemHack 2026 × Saylani IT | Batch 18 MWAD-F

A Pakistani super app where households book, pay for, and track everyday services — home repairs, health visits, tutoring and more — in Urdu and English.

## Tech Stack

- **Frontend:** React 19 + Vite, Tailwind CSS, React Router, React Hook Form, Axios, Socket.IO Client
- **Backend:** Node.js + Express 5, JWT + bcrypt, Socket.IO, Multer, Mongoose
- **Database:** MongoDB Atlas
- **Deployment:** Vercel (frontend + serverless API)

## Features

| # | Feature | Status |
|---|---------|--------|
| 1 | Auth & RBAC (Customer / Provider / Admin, invite-only admin) | ✅ |
| 2 | Provider management with document upload, admin verify/reject | ✅ |
| 3 | Booking lifecycle with tracking number (SH-2026-XXXX), 6 statuses, full history | ✅ |
| 4 | Real-time Socket.IO (JWT-auth sockets, live status, new-job alerts, stored notifications) | ✅ |
| 5 | Simulated wallet payment with idempotency (no double charge) | ✅ |
| 6 | Admin dashboard (bookings by status/category/area, revenue, search) | ✅ |

## Quick Start

```bash
git clone https://github.com/rahedeen-siddiqui105/hackathon-mern-stack.git
cd hackathon-mern-stack
cp .env.example .env   # fill in MONGODB_URI and JWT_SECRET
npm install
npm run seed           # creates test users, services, providers
npm run dev            # API on :5000, React on :5173
```

## Seeded Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | customer@sahulat.pk | password123 |
| Customer | fatima@sahulat.pk | password123 |
| Provider | provider@sahulat.pk | password123 |
| Admin | admin@sahulat.pk | admin123 |

Admin invite code: `SAHULAT-ADMIN-2026`

## API Endpoints

### Auth
- `POST /api/auth/register` — Register (customer/provider/admin)
- `POST /api/auth/login` — Login, returns JWT
- `GET /api/auth/me` — Current user (protected)

### Bookings
- `POST /api/bookings` — Create booking (customer)
- `GET /api/bookings` — List bookings (role-filtered)
- `GET /api/bookings/:id` — Booking detail (ownership-checked)
- `PATCH /api/bookings/:id/status` — Update status (provider/admin)
- `POST /api/bookings/:id/cancel` — Cancel (customer)
- `GET /api/bookings/track/:trackingNumber` — Public tracking

### Payments
- `POST /api/payments` — Pay from wallet (idempotent)
- `GET /api/payments` — Payment history
- `GET /api/payments/:id/receipt` — Receipt
- `GET /api/payments/wallet/balance` — Wallet balance

### Providers
- `POST /api/providers/apply` — Apply with documents (Multer)
- `GET /api/providers` — List providers
- `PATCH /api/providers/:id/verify` — Admin verify/reject
- `PATCH /api/providers/availability` — Toggle availability

### Services
- `GET /api/services` — List services
- `POST /api/services` — Create (admin)

### Notifications
- `GET /api/notifications` — User notifications + unread count
- `PATCH /api/notifications/:id/read` — Mark as read
- `PATCH /api/notifications/read-all` — Mark all read

### Admin
- `GET /api/admin/stats` — Dashboard stats
- `GET /api/admin/users` — User management

## Architecture

```
Client (React + Vite)
  ├── AuthContext (JWT token management)
  ├── SocketContext (Socket.IO real-time)
  └── Pages: Home, Login, Register, Dashboard, BookService, BookingDetail, Notifications
        Customer / Provider / Admin dashboards

Server (Express + Socket.IO)
  ├── Middleware: auth (JWT verify), authorize (RBAC)
  ├── Models: User, Provider, Service, Booking, Payment, Notification, Counter
  ├── Routes: auth, bookings, payments, providers, services, notifications, admin
  └── Socket.IO: JWT-authenticated, user rooms, booking rooms, live notifications

Database (MongoDB Atlas)
  └── Collections: users, providers, services, bookings, payments, notifications, counters
```

## Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `notification` | Server → Client | New notification for user |
| `booking-status` | Server → Client | Booking status changed |
| `new-job` | Server → Client | New booking for provider |
| `watch-booking` | Client → Server | Subscribe to booking updates |

## AI Tools Declaration

This project was built with the assistance of **Claude Code** (Anthropic AI coding assistant) during FemHack 2026. All code has been reviewed and understood by the developer.
