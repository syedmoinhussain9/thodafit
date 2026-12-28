# API_&_DEPLOYMENT.md — Track B (Web App / PWA) Operations

## 1. API Routes & Backend Architecture
- **MVP Backend:** None. ThodaFit MVP has **zero** Next.js API routes (`/api/*`), zero server-side sessions, and zero remote databases. All reads/writes occur locally in IndexedDB (`ThodaFitDB`).
- **Phase 2 Optional Sync (Client-Side BYOC):** When optional Google Drive backup is enabled, the browser authenticates directly via Google Identity Services (OAuth 2.0 implicit/PKCE token flow) using the restricted scope `https://www.googleapis.com/auth/drive.appdata`. The app reads/writes a single `thodafit-backup-v1.json` file inside the user's hidden `appDataFolder`. No user data ever touches a ThodaFit server.

## 2. Database Migration Strategy (`Dexie.js`)
- Schema versions are managed declaratively in `/src/lib/db.ts`:
  - `db.version(1).stores({...})` defines the initial 6 tables.
  - Any future schema change increments to `db.version(2)` with an explicit `.upgrade(tx => ...)` handler—never destructive resets.
- Exported JSON backups carry `"schemaVersion": 1` at the root so `backup.ts` can safely migrate older backup files on import.

## 3. Environment Variables (`.env.local`)
- **MVP:** No environment variables required. The app builds and runs with an empty `.env.local`.
- **Phase 2 (Optional Google Drive Sync):**
```bash
# Public OAuth Client ID for client-side Google Drive appDataFolder sync only
NEXT_PUBLIC_GOOGLE_CLIENT_ID=""
```

- *Rule: Never store OAuth client secrets or private keys in this repository.*

## 4. Vercel Deployment Configuration

- **Platform:** Vercel (Free Hobby tier).
- **Build Command:** `npm run build` (triggers Next.js production build, `next/font` self-hosted font bundling for `Inter` + `Noto Sans Devanagari`, and Serwist Service Worker generation).
- **Output:** Standard Next.js static/edge output.
- **Required HTTP Headers (`next.config.ts`):**
  - `Service-Worker-Allowed: /` and `Cache-Control: no-cache, no-store, must-revalidate` on `/sw.js` so PWA updates propagate cleanly.
  - Strict security headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Frame-Options: DENY`.

## 5. Privacy & Zero-Telemetry Guarantee

- Zero third-party analytics scripts, zero tracking cookies, and zero server-side logging of health metrics.
- Zero runtime CDN font requests; `Inter` and `Noto Sans Devanagari` are bundled at build time via `next/font`.
- All personal metrics (BMI, food, sleep, sickness) remain strictly on the user's device unless the user explicitly exports a JSON file or opts into Phase 2 Google Drive `appDataFolder` sync.

---