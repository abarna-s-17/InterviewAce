# InterviewAce — Smart Interview Preparation Ecosystem (Hackathon Demo)

This is a fully functional full-stack demo product with real JWT + bcrypt auth flow and in-memory JSON data management on the backend.

## What you get

- **Study Mode**: Subjects → Topics → Markdown notes with scroll progress + bookmarks + “AI Explain Concept” (typing animation)
- **Quick Revision**: 60-second swipeable flashcard deck (simulated)
- **Company Wise Preparation**: Amazon / Zoho / TCS / Infosys / Soliton / Google roadmap pages
- **Practice Mode**: Mock interview simulator (timer + recording simulation + fake AI feedback + confidence chart) + Coding practice (fake editor + submission animation + confetti)
- **Analytics Dashboard**: Animated Recharts (radar chart, trend, consistency, study-time)
- **Gamification**: XP/Level, leaderboard, daily challenge, achievement unlock modal animation
- **Admin Panel**: Revenue chart, user growth, platform usage, top topics, mock interview analytics

## Tech Stack (STRICT)

- **Frontend**: React + Vite + Tailwind CSS + Framer Motion + Recharts + Lucide Icons
- **Backend**: Node.js + Express
- **Database**: Fake JSON + in-memory store (server restart resets data)
- **Auth**: JWT + bcrypt password hashing

---

## Folder Structure

- `client/` — React + Vite app
- `server/` — Express API (in-memory DB + fake AI)
- `shared/` — Shared mock data used by the API and UI

---

## Local Setup (Run End-to-End)

### 1) Requirements

- Node.js 18+ (tested with Node 24)
- npm

### 2) Install dependencies

From the repo root (`Interview Prep App/`):

```bash
npm install
```

Then install workspace apps:

```bash
npm --prefix client install
npm --prefix server install
```

### 3) Configure environment variables

Copy env examples:

```bash
copy client\.env.example client\.env
copy server\.env.example server\.env
```

### 4) Start the app (frontend + backend)

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000`

---

## Dummy Authentication

Login uses hardcoded users (hashed in memory with bcrypt):

- `student@test.com` / `123456`
- `admin@test.com` / `123456`

JWT is stored in the browser under:

- `localStorage.interviewace_token`

---

## Deployment Guide

### Backend (Render)

1. Create a Render Web Service pointing to the `server/` directory.
2. Set:
   - Start Command: `npm install && npm run start`
   - Environment:
     - `PORT` (Render will often override automatically)
     - `JWT_SECRET` (use `server/.env.example` value or a new one)
3. Expose the service publicly and note the base URL.

### Frontend (Vercel)

1. Create a Vercel project and set **Root Directory** to `client/` (do not deploy repo root).
2. Vercel will use `client/vercel.json`:
   - Build Command: `npm run build:vercel`
   - Output Directory: `dist`
   - SPA fallback routing for React Router refresh/deep-link support.
3. Set Environment Variable:
   - `VITE_API_URL` = your Render backend URL, e.g. `https://your-backend.onrender.com`
4. Redeploy after setting env vars.

### Important Monorepo Deployment Rule

- Deploy **frontend only** from `client/` to Vercel.
- Deploy **backend only** from `server/` to Render.
- Do not deploy Express server code on Vercel for this architecture.

### Build Frontend Locally Before Deploy

From `client/`:

```bash
npm install
npm run build:vercel
```

If this command succeeds, Vercel build should also succeed.

### CORS

Backend uses permissive `cors()` for hackathon demo speed. For production, lock origins down.

---

## API Design

Mandatory endpoints implemented:

- `POST /auth/login`
- `GET /subjects`
- `GET /topics/:id`
- `GET /practice/questions`
- `POST /practice/submit`
- `GET /dashboard/stats`
- `GET /leaderboard`

Additional protected admin endpoints:

- `GET /admin/users`
- `GET /admin/stats`
- `GET /admin/practice-analytics`

## Real AI Integration Plan (Upgrade Roadmap)

Replace the fake AI endpoints:

- `/api/ai/explain`
- `/api/ai/chat`
- `/api/ai/feedback`

with real LLM calls:

1. Add OpenAI (or any LLM provider) on the server.
2. Stream responses to the client (SSE/WebSocket) to keep the typing realism.
3. Use prompt templates:
   - Study explain: “definition → steps → trade-offs → summary”
   - Feedback: rubric-based scoring + structured suggestions
   - Chat: contextual memory (last 10 messages)

---

## Real Database Plan (Upgrade Roadmap)

Replace in-memory store with a real DB:

1. Use Postgres + Prisma (or MongoDB if you prefer document storage).
2. Tables/collections:
   - `users` (email, role, hashed password or OAuth)
   - `bookmarks` (userId, topicId)
   - `study_sessions` (topicId, seconds, timestamps)
   - `practice_sessions` (questionId, answer, score, confidenceHistory)
   - `analytics_rollups` (optional cached aggregates)
3. Add migrations and server-side auth middleware.

---

## System Architecture Diagram

```mermaid
flowchart TB
  U[User Browser] -->|React Router + UI| F[React + Vite Frontend]
  F -->|JWT from localStorage| A[API Service Layer]
  A --> B[Express API (Node.js)]
  B --> S[In-memory "Fake DB" + Shared Mock Data]
  B --> AI[Fake AI Generator (Simulated delays + typing)]
  F --> C[Recharts + Framer Motion UI]
  Admin[Admin Route UI] --> B
```

---

## Future UI/UX Enhancements (Optional)

- Persist UI preferences (theme, sidebar collapse) per user
- Add real progress tracking across sessions (DB-backed)
- Add streaming AI responses to match “real AI product feel”

