# CodeVerse AI — Full-Stack AI Programming Learning Platform

![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%20%2B%20Tailwind%20v4-61DAFB?logo=react&logoColor=black)
![Backend](https://img.shields.io/badge/Backend-Express%20%2B%20TypeScript-3178C6?logo=typescript&logoColor=white)
![Database](https://img.shields.io/badge/DB-MongoDB%20%7C%20Local%20JSON%20Fallback-47A248?logo=mongodb&logoColor=white)
![AI](https://img.shields.io/badge/AI-Gemini%201.5%20Flash%20%2B%2013%20Modes-8E75B2)

**CodeVerse AI** is a full-stack TypeScript programming education platform featuring interactive language tutorials, coding challenges, a multi-language code execution sandbox, gamified XP/badges/certificates, and a **13-mode Gemini AI assistant**—with built-in local fallbacks so you can run the entire stack without external databases or API keys.

---

## Core Architecture & Features

### Frontend (`frontend/` — React 19 + TypeScript + Vite)
- **Pages**: `LandingPage`, `LoginPage`, `RegisterPage`, `Dashboard`, `LearnPortal` (`/learn/:language`), and `AdminPanel` (`/admin`).
- **Context & UI**: `AuthContext`, `ThemeContext`, `AIChatContext`, `Navbar`, and a global `FloatingAIAssistant` widget styled with **Tailwind CSS v4**, **Framer Motion**, and **Lucide React** icons.
- **Dev Proxy**: Runs on **`http://localhost:5179`** (`strictPort: true`) and proxies `/api` requests to the backend at `http://localhost:5000`.

### Backend (`backend/` — Express + TypeScript)
- **Auth & Roles (`/api/auth/*`)**: JWT (`jsonwebtoken`) authentication and `bcryptjs` password hashing with `authMiddleware` and `adminMiddleware`.
- **13 Specialized AI Tools (`/api/ai/assist`)**: Powered by `@google/generative-ai` (`gemini-1.5-flash`), automatically failing over to rich contextual mock completions if `GEMINI_API_KEY` is unset or unavailable:
  `tutor` · `generator` · `explainer` · `detector` · `optimizer` · `project` · `debug` · `coach` · `resume` · `career` · `roadmap` · `voice` · `chat`
- **Multi-Mode Code Sandbox (`/api/sandbox/run`)**:
  - **JavaScript**: Runs inside Node's isolated `vm` module (3-second timeout).
  - **Python & Go**: Executes via native `python` / `go run` in `backend/temp/` (5-second timeout with cleanup).
  - **Other Languages**: Returns structured sandbox simulation output.
- **Resilient Database Layer (`backend/src/config/db.ts`)**: Connects to **MongoDB** via Mongoose when `MONGODB_URI` is provided, and seamlessly switches to a seeded local JSON database (`backend/data/db.json`) otherwise.
- **Gamification & Admin (`/api/user/progress`, `/api/user/certificate`, `/api/leaderboard`, `/api/admin/*`)**: XP & level calculation (`100 XP` per level), milestone badges (`Level 5 Scholar`, `XP Dynamo`), language completion certificates with verification codes, top-10 leaderboard, and admin analytics/announcements.

---

## Monorepo Structure

```text
codeverse-ai/
├── package.json                    # Root orchestrator (install:all, dev via concurrently)
├── backend/
│   ├── package.json                # Express, Mongoose, JWT, bcryptjs, @google/generative-ai, tsx
│   ├── tsconfig.json
│   ├── .env                        # PORT, MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
│   ├── data/db.json                # Auto-seeded JSON fallback database
│   └── src/
│       ├── server.ts               # Express entry point, /health & production static serving
│       ├── config/db.ts            # MongoDB + JSON mock DB connector
│       ├── controllers/            # auth, ai, sandbox, admin controllers
│       ├── middleware/             # JWT & admin role guards
│       ├── models/                 # User, Tutorial, Challenge, Submission models
│       └── routes/api.ts           # All /api routes
└── frontend/
    ├── package.json                # React 19, Vite, Tailwind v4, Framer Motion, React Router
    ├── vite.config.ts              # Port 5179 + /api -> localhost:5000 proxy
    └── src/
        ├── App.tsx                 # Client-side routes & context providers
        ├── components/             # Navbar, FloatingAIAssistant
        ├── context/                # AuthContext, ThemeContext, AIChatContext
        └── pages/                  # Landing, Login, Register, Dashboard, LearnPortal, AdminPanel
```

---

## Environment Configuration

Configure `backend/.env`:

```env
PORT=5000
MONGODB_URI=
JWT_SECRET=your_jwt_secret_here
GEMINI_API_KEY=
```

- Leave `MONGODB_URI` empty to use the local JSON database at `backend/data/db.json`.
- Leave `GEMINI_API_KEY` empty to use the built-in CodeVerse Simulation Engine.

---

## Installation & Running

### 1. Install All Dependencies (Root, Backend, Frontend)

```bash
npm install
npm run install:all
```

### 2. Start Both Backend & Frontend in Development Mode

```bash
npm run dev
```

This runs `concurrently`:
- **Backend API**: `http://localhost:5000` (Health check: `http://localhost:5000/health`)
- **Frontend App**: `http://localhost:5179`

### Individual Workspace Scripts

```bash
# Run backend only
npm run dev:backend

# Run frontend only
npm run dev:frontend

# Production build (frontend & backend)
npm run build --prefix backend
npm run build --prefix frontend
```
