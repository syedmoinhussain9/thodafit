# API_&_DEPLOYMENT.md — Track B (Web App / PWA) Operations

**Current Release:** `v0.1.0` (`package.json` `"version": "0.1.0"`, `"license": "PolyForm-Noncommercial-1.0.0"`).

## 1. API Routes & Backend Architecture
- **MVP Backend:** None. ThodaFit MVP has **zero** Next.js API routes (`/api/*`), zero server-side sessions, and zero remote databases. All reads/writes occur locally in IndexedDB (`ThodaFitDB`).
- **Phase 2 Optional Sync (Client-Side BYOC — Post-MVP):** When optional Google Drive backup is enabled, the browser authenticates directly via Google Identity Services (OAuth 2.0 token flow) using restricted scope `https://www.googleapis.com/auth/drive.appdata`, reading/writing `thodafit-backup-v1.json` inside the user's hidden `appDataFolder`. No user data ever touches a ThodaFit server.

## 2. Environment Variables
- **MVP:** **Zero environment variables required.** Do NOT create or commit dummy `.env` keys.
  - Note: `next.config.ts` reads `process.env.VERCEL_GIT_COMMIT_SHA ?? "phase-0"` solely to version Serwist `additionalPrecacheEntries`. Vercel automatically injects `VERCEL_GIT_COMMIT_SHA` on every build; locally it falls back safely to `"phase-0"`.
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
- **Bundler Rule:** Run Next.js production builds with `--webpack` when `@serwist/next` is enabled (avoids Turbopack hook conflicts). Service Worker registration is disabled during `next dev` to prevent stale dev caches.
- **Precached Assets:** App shell, `/`, `/onboarding`, `/my-stuff`, `/profile`, Next.js static JS/CSS chunks, self-hosted `next/font` files (`Inter` + `Noto Sans Devanagari`), `manifest.webmanifest`, and `/icons/*` (`icon-192.png`, `icon-512.png`, `icon-512-maskable.png`).
- **Safe Activation Strategy:**
  - `navigationPreload: false` and `prefetch={false}` on internal `<Link>` elements eliminate offline `?_rsc=` network errors.
  - Uses `clientsClaim: true` and `defaultCache` without force-reloading an active workout or Shadow Boxing session (`reloadOnOnline: false`).
- **Manifest (`src/app/manifest.ts`):** `name: "ThodaFit — 0.1% Better Every Day"`, `short_name: "ThodaFit"`, `start_url: "/"`, `display: "standalone"`, `orientation: "portrait"`, `background_color: "#F8F9F7"`, `theme_color: "#3E7C59"`, icons (`192` any, `512` any, `512` maskable).

## 5. HTTP Security & SW Headers (`next.config.ts`)
Headers are configured directly inside `next.config.ts` (works natively on Vercel with **no `vercel.json` override required**):

| Route Pattern | Header | Value |
| :--- | :--- | :--- |
| `/sw.js` | `Service-Worker-Allowed` | `/` |
| `/sw.js` | `Cache-Control` | `no-cache, no-store, must-revalidate` |
| `/(.*)` | `X-Content-Type-Options` | `nosniff` |
| `/(.*)` | `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `/(.*)` | `X-Frame-Options` | `DENY` |
| `/(.*)` | `Permissions-Policy` | `geolocation=(), camera=(), microphone=()` |
| `/(.*)` | `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'` |

- *CSP Note:* Static/offline-precached Next.js App Router requires `'unsafe-inline'` for framework hydration scripts and inline styles (nonce-based strict CSP forces dynamic per-request SSR, breaking offline static precaching). Development mode (`NODE_ENV !== "production"`) adds `'unsafe-eval'` and `ws: wss:` strictly for `next dev --webpack` source maps and HMR; **production never includes `'unsafe-eval'` or `ws:`/`wss:`**. Web Audio API and `window.speechSynthesis` require no network directive. When Phase 2 Google Drive sync is added, extend `connect-src` / `script-src` only for `accounts.google.com` and `www.googleapis.com`.
- *Permissions Policy Note:* Explicitly disables `geolocation`, `camera`, and `microphone` at the browser level (unrecognized `notifications` token was removed in Hat 4 / ADR-023 so Chromium logs zero header warnings).

## 6. Vercel Import & Deploy (`syedmoinhussain9/thodafit`)
1. Push the verified `main` branch to `https://github.com/syedmoinhussain9/thodafit` (confirm `.gitignore` excludes `.next/`, `public/sw.js*`, `test-results/`, `playwright-report/`, and `.env*`).
2. In Vercel, click **Add New… → Project** and import **`syedmoinhussain9/thodafit`**.
3. Confirm Project Settings:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `.`
   - **Build Command:** Default (`npm run build`, which runs `next build --webpack` + Serwist SW generation)
   - **Install Command:** Default (`npm install`)
   - **Output Directory:** Default (`.next`)
   - **Environment Variables:** **None** (leave empty for MVP)
   - **`vercel.json`:** Not needed (headers & SW config live in `next.config.ts`)
4. Click **Deploy** and note the assigned `https://<your-app>.vercel.app` domain.

## 7. Live Production Verification Checklist
Run after Vercel marks the deployment **Ready** (replace `<URL>` with your live domain):

- [ ] **Root `/` security headers:**
  ```bash
  curl -sS -I https://<URL>/
  ```
  Confirm HTTP `200`, `Content-Security-Policy` (no `'unsafe-eval'`, no `ws:`/`wss:`), `Permissions-Policy: geolocation=(), camera=(), microphone=()`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Frame-Options: DENY`.
- [ ] **Service Worker `/sw.js` headers:**
  ```bash
  curl -sS -I https://<URL>/sw.js
  ```
  Confirm HTTP `200`, `Cache-Control: no-cache, no-store, must-revalidate`, and `Service-Worker-Allowed: /`.
- [ ] **Manifest & icons:** Verify `GET /manifest.webmanifest` returns `200` and `/icons/icon-192.png`, `/icons/icon-512.png`, `/icons/icon-512-maskable.png` load cleanly.
- [ ] **Zero external calls:** In desktop DevTools → Network, verify zero requests to Google Fonts CDN, analytics, or `/api/*`, and zero console errors.

## 8. Real-Phone HTTPS Offline Cold-Launch Checklist
1. Open `https://<URL>` on a real phone (Android Chrome and/or iOS Safari) over Wi-Fi/data.
2. Complete onboarding once (add a quick food or walk entry so Dexie contains real state).
3. Install to Home Screen (**Add to Home Screen** / **Install app**).
4. Open the installed app once while online and reload once so the Serwist Service Worker finishes activating and precaching all routes/fonts.
5. Turn on **Airplane Mode** (Wi-Fi + mobile data off).
6. Swipe the app completely closed from Recents.
7. Cold-launch ThodaFit from its Home Screen icon and confirm:
   - `/` loads immediately with self-hosted `Inter` + `Noto Sans Devanagari` fonts.
   - Saved profile, theme, and logged Dexie entries are intact.
   - Switching to `/my-stuff` and `/profile` works cleanly offline with zero blank screens or errors.
   - Safe-area spacing (`AppHeader` top and `BottomNav` bottom) looks clean on the phone viewport.

## 9. Rollback & Alternative Hosting Note
- **Instant Rollback (Vercel):** In Vercel Dashboard → **Deployments**, select the last known good deployment → `⋯` → **Promote to Production** (takes effect immediately without waiting for a rebuild).
- **Git Rollback:** Run `git revert <bad-commit-sha>` on `main` and push to trigger a clean rebuild preserving commit history.
- **Alternative Static Host (Cloudflare Pages):** Vercel Hobby tier is strictly for **noncommercial** use. If commercial ads, sponsorships, or paid features are ever introduced in the future, move hosting to **Cloudflare Pages** (or Vercel Pro), serving static build assets with matching CSP and `/sw.js` headers via a `_headers` file.

## 10. Privacy & Zero-Telemetry Guarantee
- Zero third-party analytics scripts, zero tracking cookies, zero server logs of health data.
- Zero runtime CDN font requests (`next/font/google` self-hosts at build time).
- All personal metrics remain strictly on-device unless the user explicitly exports JSON or opts into Post-MVP Google Drive `appDataFolder` sync.

---
