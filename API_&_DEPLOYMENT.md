# API_&_DEPLOYMENT.md — Track B (Web App / PWA) Operations

## 1. API Routes & Backend Architecture
- **MVP Backend:** None. ThodaFit MVP has **zero** Next.js API routes (`/api/*`), zero server-side sessions, and zero remote databases. All reads/writes occur locally in IndexedDB (`ThodaFitDB`).
- **Phase 2 Optional Sync (Client-Side BYOC — Post-MVP):** When optional Google Drive backup is enabled, the browser authenticates directly via Google Identity Services (OAuth 2.0 token flow) using restricted scope `https://www.googleapis.com/auth/drive.appdata`, reading/writing `thodafit-backup-v1.json` inside the user's hidden `appDataFolder`. No user data ever touches a ThodaFit server.

## 2. Environment Variables (`.env.local`)
- **MVP:** Completely empty `.env.local` (zero required variables).
- **Phase 2 Only (Post-MVP):**
```bash
# Public OAuth Client ID for client-side Google Drive appDataFolder sync only
NEXT_PUBLIC_GOOGLE_CLIENT_ID=""
```
- *Rule: Never commit OAuth client secrets, private keys, or API tokens to this repository.*

## 3. Database Migrations & Backup Versioning
- **`Dexie.js` Schema (`src/lib/db.ts`):**
  - `db.version(1).stores({...})` defines the 6 initial tables (`profile`, `dailyLogs`, `customFoods`, `customExercises`, `customMessages`, `preferences`).
  - Future schema edits MUST increment to `db.version(2)` with an explicit `.upgrade((tx) => ...)` migration—never destructive table drops.
- **Backup Envelope (`src/lib/backup.ts`):**
  - Export writes `"app": "thodafit"` and `"schemaVersion": 1`.
  - Future versions add pure migration transforms (`v1 -> v2`) before passing validated data into the atomic Dexie `"rw"` import transaction.

## 4. Serwist Service Worker & Offline Precaching (`src/app/sw.ts`)
- **Bundler Rule:** Run Next.js production builds with `--webpack` when `@serwist/next` is enabled (avoids Turbopack hook conflicts). Disable Service Worker registration during `next dev` to prevent stale dev caches.
- **Precached Assets:** App shell, `/`, `/onboarding`, `/my-stuff`, `/profile`, Next.js static JS/CSS chunks, self-hosted `next/font` files (`Inter` + `Noto Sans Devanagari`), `manifest.webmanifest`, and `/icons/*`.
- **Safe Activation Strategy:**
  - Use `clientsClaim: true` and `defaultCache` carefully without forcefully reloading an active session mid-workout or mid-Shadow Boxing.
  - On update discovery, allow the new SW to install in the background and activate cleanly on next reload/navigation (`skipWaiting: true` only when safe for static-shell-only assets with zero incompatible backend API changes).
- **Manifest (`src/app/manifest.ts`):** `name: "ThodaFit"`, `short_name: "ThodaFit"`, `start_url: "/"`, `display: "standalone"`, `background_color: "#F8F9F7"`, `theme_color: "#3E7C59"`, icons (`192`, `512`, `512 maskable`).

## 5. HTTP Security & SW Headers (`next.config.ts`)
Configure `headers()` in `next.config.ts` (works directly on Vercel without requiring a separate `vercel.json`):

| Route Pattern | Header | Value |
| :--- | :--- | :--- |
| `/sw.js` | `Service-Worker-Allowed` | `/` |
| `/sw.js` | `Cache-Control` | `no-cache, no-store, must-revalidate` |
| `/(.*)` | `X-Content-Type-Options` | `nosniff` |
| `/(.*)` | `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `/(.*)` | `X-Frame-Options` | `DENY` |
| `/(.*)` | `Permissions-Policy` | `geolocation=(), camera=(), microphone=(), notifications=()` |
| `/(.*)` | `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'` |

- *CSP Note:* Static/offline-precached Next.js App Router requires `'unsafe-inline'` for framework hydration scripts and inline styles (nonce-based strict CSP forces dynamic per-request SSR, breaking offline static precaching). Development mode (`NODE_ENV !== "production"`) adds `'unsafe-eval'` and `ws: wss:` strictly for `next dev --webpack` source maps and HMR; **production never includes `'unsafe-eval'` or `ws:`/`wss:`**. Web Audio API and `window.speechSynthesis` require no network directive. When Phase 2 Google Drive sync is added, extend `connect-src` / `script-src` only for `accounts.google.com` and `www.googleapis.com`.
- *Permissions Policy Note:* Explicitly disables `geolocation`, `camera`, `microphone`, and `notifications` at the browser level, reinforcing ThodaFit's zero-GPS, zero-notification philosophy.

## 6. Vercel Deployment Checklist (Private GitHub → Hobby Tier)
1. Push repository to private GitHub repo (verify `.env.local` and build artifacts are `.gitignore`d).
2. Import repo in Vercel → Framework preset: **Next.js**.
3. Build command: `npm run build` (runs `next build --webpack` + Serwist SW generation).
4. Environment variables: **none** for MVP.
5. Verify post-deploy:
   - `GET /sw.js` returns `200` with `Cache-Control: no-cache, no-store, must-revalidate` and `Service-Worker-Allowed: /`.
   - `GET /manifest.webmanifest` returns `200` with valid icons.
   - DevTools → Network: zero external requests to Google Fonts CDN, analytics, or `/api/*`.
   - DevTools → Offline mode: reload `/`, `/my-stuff`, and `/profile` cleanly with Devanagari Hindi rendering.
   - Mobile Chrome (Android) & Safari (iOS): verify standalone "Add to Home Screen" install and safe-area bottom nav spacing.

## 7. Privacy & Zero-Telemetry Guarantee
- Zero third-party analytics scripts, zero tracking cookies, zero server logs of health data.
- Zero runtime CDN font requests (`next/font/google` self-hosts at build time).
- All personal metrics remain strictly on-device unless the user explicitly exports JSON or opts into Post-MVP Google Drive `appDataFolder` sync.

---
