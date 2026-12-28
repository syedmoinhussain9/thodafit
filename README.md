### 1. `README.md`

```markdown
# ThodaFit — 0.1% Better Every Day

**ThodaFit** (*थोड़ा फिट — रोज़ बस 0.1% बेहतर*) is an offline-first, zero-guilt personal health register and sports companion built for busy 9-to-5 users who want basic home movement, honest desi food awareness, and functional athletic fitness without gym-bro pressure, streaks, or spying sensors.

## Stack Lock (Track B — Offline-First PWA)
- **Framework:** Next.js (App Router) + React + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS + CSS Custom Properties (5 lightweight sport themes)
- **Local Database:** IndexedDB via `Dexie.js`
- **Offline / PWA:** `Serwist` (Service Worker precaching + standalone install)
- **Audio / Speech:** Web Speech API (`speechSynthesis`) + Web Audio API (synthesized round bell)
- **Testing:** Vitest (unit/engine tests) + Playwright (offline/E2E tests)
- **Deployment:** Vercel (static/edge hosting, zero backend server)
- **Future Portability:** All business logic and static catalogs live in `/src/core` with zero browser dependencies for direct reuse in a future React Native + Expo Android port.

## Local Setup
```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

```

Open `http://localhost:3000` in your browser. No `.env` variables or external databases are required for the MVP.

## Build, Test & Run Commands

```bash
# Type-check strictly
npm run typecheck

# Run unit tests (/src/core engines & Dexie adapters)
npm run test

# Production build (generates Serwist service worker)
npm run build

# Start production server locally
npm run start

```
---

