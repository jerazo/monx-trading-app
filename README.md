## Trading App

A full‑stack marketplace where users can post both brand‑new and preloved items. The mobile app separates browsing for New vs Preloved, includes comments on items, and supports user account ratings.

### Tech Stack
- **Mobile app**: Expo (React Native, TypeScript), React Navigation
- **Backend**: Node.js, Express, TypeScript, Zod, JWT auth, Prisma ORM
- **Database**: Postgres (Docker), Adminer for DB UI

### Monorepo Layout
```
Trading App/
  ├─ backend/             # Node + Express + Prisma API
  │  ├─ prisma/           # Prisma schema & migrations
  │  └─ src/              # API source code
  ├─ app/                 # Expo React Native app
  └─ docker-compose.yml   # Postgres + Adminer
```

### Features
- Separate browsing for **New** and **Preloved** items
- Create, update, delete your own items
- Item comments
- User profiles with ratings (1‑5) and rating average
- JWT‑based authentication (register/login)

---

## Prerequisites
- Node.js 18+ and npm
- Docker Desktop (for Postgres)
- For iOS: Xcode + iOS Simulator runtime (see Troubleshooting below)
- For Android (optional): Android Studio + emulator

---

## Quick Start

### 1) Start the database
From repo root:
```bash
docker compose up -d db
```
Adminer (DB UI) will be at `http://localhost:8080`.
- System: Postgres
- Server: db (or localhost)
- Username: trading
- Password: tradingpassword
- Database: trading_app

### 2) Backend setup
```bash
cd backend
cp .env.example .env   # Update JWT_SECRET as desired
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev            # Starts on http://localhost:4000
```
Health check:
```bash
curl http://localhost:4000/health
# {"ok": true}
```

### 3) Mobile app (Expo)
```bash
cd ../app
npm install
# iOS simulator (Mac):
npm run ios
# Android emulator:
npm run android
# Web (optional):
npm run web
```
If using a physical device, update API base URL in `app/src/api.ts` to your machine IP (e.g., `http://192.168.1.10:4000/api`).
- Android emulator host: `http://10.0.2.2:4000/api`
- iOS simulator/Expo web: `http://localhost:4000/api`

---

## Configuration
Backend environment (`backend/.env`):
```
PORT=4000
JWT_SECRET=change_me_to_a_long_random_secret
NODE_ENV=development
DATABASE_URL="postgresql://trading:tradingpassword@localhost:5432/trading_app?schema=public"
```

---

## API Overview
Base URL: `http://localhost:4000/api`

- **Auth**
  - `POST /auth/register` { email, password, name, bio? } → { user, token }
  - `POST /auth/login` { email, password } → { user, token }
  - `GET /auth/me` (Bearer token) → user

- **Items**
  - `GET /items?type=NEW|PRELOVED&take=&skip=` → list
  - `GET /items/:id` → item detail
  - `POST /items` (Bearer) { title, description, price, conditionType: NEW|PRELOVED, images: string[] }
  - `PUT /items/:id` (Bearer)
  - `DELETE /items/:id` (Bearer)

- **Comments**
  - `GET /items/:id/comments` → list item comments
  - `POST /items/:id/comments` (Bearer) { content }

- **Users & Ratings**
  - `GET /users/:id` → profile (with rating average/count)
  - `GET /users/:id/ratings` → list ratings for user
  - `POST /users/:id/ratings` (Bearer) { score: 1-5, comment? } (upserts rater→ratee)

---

## Useful Scripts
Backend (`backend/package.json`):
- `npm run dev` – start API with live reload
- `npm run build` – compile TypeScript
- `npm run start` – run compiled server
- `npm run prisma:generate` – generate Prisma client
- `npm run prisma:migrate` – run dev migration
- `npm run prisma:studio` – open Prisma Studio

App (`app/package.json`):
- `npm run ios` – open iOS simulator and run
- `npm run android` – open Android emulator and run
- `npm run web` – run Expo web

---

## How to Use (happy path)
1) In the app, go to Account → Register → you’ll receive a token (stored in memory)
2) Create a new item (toggle New/Preloved)
3) Browse New/Preloved tabs → tap an item → view details
4) Post a comment (requires login)
5) Open a seller’s profile → submit a rating (requires login)

---

## Troubleshooting
- **No iOS devices available in Simulator.app**
  - Install a runtime via Xcode → Settings → Platforms → iOS → Download the latest runtime.
  - Then create & boot a simulator:
    ```bash
    RUNTIME=$(xcrun simctl list runtimes | awk '/iOS .*\(.*\)/ {print $NF}' | tr -d '()' | head -n1)
    UDID=$(xcrun simctl create "iPhone 15" "com.apple.CoreSimulator.SimDeviceType.iPhone-15" "$RUNTIME")
    xcrun simctl boot "$UDID" || true
    open -a Simulator
    ```
- **Docker daemon not running**
  - Start Docker Desktop, then: `docker compose up -d db`
- **Expo dependency mismatch warnings**
  - Use `npx expo install <pkg>` to align versions.
- **Mobile device cannot reach backend**
  - Replace `localhost` with your machine LAN IP in `app/src/api.ts`.
- **Database connection issues**
  - Confirm `DATABASE_URL` in `backend/.env` and that Postgres is healthy.

---

## Notes
- This is a starter implementation focused on core flows.
- Recommended next steps: image uploads, search & filters, chat/offers, pagination, and push notifications.
