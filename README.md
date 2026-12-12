# SkillBridge

SkillBridge is a full-stack beginner-first freelancing marketplace. It connects new freelancers with affordable local and digital work, and automatically creates verified portfolio entries only after a client approves completed contract milestones.

## Stack

- React 18, Vite, Bootstrap 5, React Router, Axios, Recharts, Socket.IO client
- Node.js, Express, JWT, bcrypt, Mongoose, Socket.IO
- MongoDB
- Optional Cloudinary, Nodemailer and Gemini integrations

## Core workflows

- Public project discovery and beginner-friendly filters
- JWT registration/login with freelancer and client roles
- Project posting, proposals, acceptance and contract creation
- Milestone submission/revision/approval
- Simulated payment tracking (no real money transfer)
- Backend-enforced verified portfolio generation after final approval
- Reviews, notifications, reports, disputes and admin moderation
- Rule-based AI project matching and proposal drafts
- Real-time Socket.IO transport with JWT authentication

## Setup

1. Install Node.js 18+ and MongoDB.
2. Run `npm install` and `npm --prefix client install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`.
4. Run `npm run seed`.
5. Run `npm run dev`.

The frontend runs on `http://localhost:5173`; the API runs on `http://localhost:5000`.

## Demo accounts

After seeding:

- Admin: `admin@skillbridge.local` / `Admin123!`
- Freelancer: `freelancer1@demo.skillbridge.local` / `Demo123!`
- Client: `client1@demo.skillbridge.local` / `Demo123!`

The seed script is idempotent and uses `findOneAndUpdate`.

## Environment

See `.env.example`. `GEMINI_API_KEY`, Cloudinary and SMTP variables are optional; the app uses rule-based AI and simulated payments when providers are not configured.

## Build and test

```sh
npm run build
npm test
```

## API overview

- `POST /api/auth/register`, `/login`, `/forgot`, `/reset`
- `GET /api/projects`, `GET /api/projects/:id`, `POST /api/projects`
- `POST /api/marketplace/proposals`, `GET /api/marketplace/proposals`
- `PATCH /api/marketplace/proposals/:id`
- `GET /api/marketplace/contracts`
- `POST /api/marketplace/contracts/:id/milestones`
- `PATCH /api/marketplace/milestones/:id`
- `POST /api/marketplace/payments`, `/reviews`
- `GET /api/community/notifications`, `/conversations`
- `GET /api/admin/stats`, `/users`, `/reports`, `/disputes`
- `POST /api/ai/match`, `/proposal`, `/description`

## Deployment

Build the frontend (`npm run build`) and set `NODE_ENV=production`; Express serves `client/dist`. Configure a managed MongoDB URI, long random JWT secrets, production CORS origin, and HTTPS. Do not commit `.env`.
