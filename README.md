# ThodaFit (`v0.1.0`) — 0.1% Better Every Day

**ThodaFit** (*थोड़ा फिट — रोज़ बस 0.1% बेहतर*) is an offline-first, zero-guilt personal health register and sports companion built for busy 9-to-5 users who want basic home movement, honest desi food awareness, and functional athletic fitness without gym-bro pressure, streaks, red warnings, or spying sensors.

## Features
- **100% Offline-First & Local-Only:** All data lives exclusively inside your browser's IndexedDB (`ThodaFitDB` via `Dexie.js`) with a `Serwist` service worker precaching every route, icon, manifest, and self-hosted font (`Inter` + `Noto Sans Devanagari`). Zero logins, zero backend servers, zero tracking, zero ads.
- **Bilingual (`EN / हिं`):** Casual English and everyday conversational Devanagari Hindi across the UI and bundled Layer 1 catalogs.
- **Today Register (`/`):** Honest maintenance baselines (`bmiBmr`), deterministic 70-30 daily movement checklist with Low Battery stretches and Sick Mode override, everyday desi foods with sweet celebrations and egg-free veg natural protein swaps, manual pace-based walk logging, and sleep tracking.
- **Shadow Boxing (Levels 1–5):** Standalone native `<dialog>` round timer (`2 min` / `3 min`) with multi-punch combinations (`1–6`, body shots, slips/ducks/rolls), `Words` vs `1-2-3` coach callouts, synthesized Web Audio round bell, and optional SpeechSynthesis voice cues with automatic visual-only fallback.
- **Khel Ki Pathshala & Two-Layer Customization (`/my-stuff`):** Four starter sport guides (`tennis`, `badminton`, `cricket`, `boxing`) plus custom foods, exercises, and chill lines with reversible hide/unhide for built-in defaults.
- **5 Sport Themes & Light/Dark Mode:** `default`, `army`, `badminton`, `cricket`, and `athletics` themes paired with an orthogonal Light/Dark toggle (`data-mode="light" | "dark"`).
- **Backup & Restore (`/profile`):** Full local JSON export/import (`schemaVersion: 1`, `<= 5 MB`, strict runtime validation, atomic Dexie `"rw"` replace-on-import).

## Stack Lock (Track B — Offline-First PWA)
- **Framework:** Next.js `16` (App Router, `--webpack` build for Serwist) + React `19` + TypeScript (`strict: true`)
- **Styling & Fonts:** Tailwind CSS v4 + CSS Custom Properties + build-time self-hosted `next/font` (`Inter` + `Noto Sans Devanagari`)
- **Local Database:** IndexedDB via `Dexie.js` (two-layer read-only JSON + user overrides)
- **Offline / PWA:** `Serwist` (Service Worker precaching + standalone install)
- **Audio / Speech:** Web Speech API (`speechSynthesis`) + Web Audio API (synthesized round bell)
- **Testing:** Vitest (unit/integration tests) + Playwright (production E2E & cold-offline checks)
- **Deployment:** Vercel (zero backend server, zero required environment variables)
- **Future Portability:** All domain types, engines, i18n, and static bilingual catalogs live in `/src/core` with zero browser/DOM imports for direct reuse in a future React Native + Expo Android port.

## Prerequisites
- **Node.js:** `>= 20.9.0` (verified on `v24.16.0`)
- **Package Manager:** `npm`
- **Environment Variables:** **None required** for the MVP (no `.env` file, API keys, or external database needed).

## Local Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local development server (Service Worker disabled in dev)
npm run dev

# 3. Type-check strictly (tsc --noEmit)
npm run typecheck

# 4. Run unit & integration tests (Vitest + fake-indexeddb)
npm run test

# 5. Production build (next build --webpack + Serwist /sw.js generation)
npm run build

# 6. Start production server locally
npm run start

# 7. Run production E2E & cold-offline checks (Playwright, port 3001)
npm run test:e2e
```

Open `http://localhost:3000` in your browser during `npm run dev`.

## Deployment
ThodaFit deploys cleanly to **Vercel** using the default **Next.js** preset (`npm run build` runs `next build --webpack`) with **zero environment variables** and no custom `vercel.json` required. See [API_&_DEPLOYMENT.md](API_&_DEPLOYMENT.md) for exact Vercel import steps, post-deploy header checks, and the real-phone HTTPS offline cold-launch checklist.

## License

`ThodaFit` (web PWA) is licensed under the **PolyForm Noncommercial License 1.0.0** (`SPDX: PolyForm-Noncommercial-1.0.0`). See [LICENSE](LICENSE) for the full, unmodified license text.

```text
Required Notice: Copyright (c) 2026 S. M. Hussain (https://github.com/syedmoinhussain9/thodafit)
```

In plain English: ThodaFit is **source available** and free to use, study, and share for **personal, educational, and noncommercial purposes**. Commercial use, paid hosting, or resale by third parties is not permitted without prior written permission from the author.

## Contributing

Bug reports, ideas, and pull requests that help improve the free web app are welcome! By submitting a contribution, you agree that it is provided under the same **PolyForm Noncommercial License 1.0.0** terms.

---
