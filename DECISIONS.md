# DECISIONS.md — Architectural Decision Records (ADRs)

## ADR-001: 100% Offline-First, Zero-Backend MVP
- **Context:** Fitness apps with cloud logins add friction, server costs, and privacy concerns.
- **Decision:** Run the entire MVP locally in the browser using IndexedDB (`Dexie.js`) and `Serwist` service worker caching.
- **Consequences:** Zero hosting/database cost, instant load times, and complete user privacy. Cross-device sync is deferred to optional Phase 2 BYOC Google Drive.

## ADR-002: Two-Layer Data Model (Read-Only JSON + IndexedDB Overrides)
- **Context:** Fixed food/exercise catalogs miss regional Indian dishes and personal humor, but mutating bundled files breaks app updates.
- **Decision:** Keep bundled catalogs read-only in `/src/core/catalogs` (Layer 1, using prefixed IDs `ex_`, `food_`, `msg_`, `sport_`) and store user additions + non-destructive, reversible `hiddenDefaultIds` in IndexedDB (Layer 2), merged at runtime.
- **Consequences:** Safe catalog updates via Vercel deploys without ever overwriting user customizations or colliding IDs across tables.

## ADR-003: Portable `/src/core` for Future Expo Android Port
- **Context:** ThodaFit launches as a Web PWA first, then ports to Google Play via React Native + Expo.
- **Decision:** Isolate all types, catalogs, i18n, and engines in `/src/core` with zero DOM/browser imports.
- **Consequences:** Core logic transfers verbatim to Android; only storage (`Dexie` → `expo-sqlite`) and audio (`Web Speech` → `expo-speech`) adapters need swapping.

## ADR-004: Zero-Guilt, Zero-Red, Zero-Sensor UX
- **Context:** Streaks, red meters, and GPS/step nagging alienate busy 9-to-5 users.
- **Decision:** Ban warning red tokens, omit streak counters, use manual pace-based walk logging, celebrate sweets, and provide Sick Mode + Low Battery Mode.
- **Consequences:** Distinct, humane brand identity aligned with *"0.1% better every day."*

## ADR-005: Bilingual Scope Lock (English + Hindi Only)
- **Context:** India has many regional languages, but translating and maintaining 10+ catalogs stalls MVP velocity.
- **Decision:** Ship `en` and `hi` in MVP using **casual, everyday conversational Hindi in Devanagari** (friendly, warm, non-preachy, natural Hinglish words like *वॉक*, *रोटी*, *कसरत* where people actually use them — zero stiff textbook Sanskritized Hindi). Allow users to type Layer 2 custom items in any language/script they prefer.
- **Consequences:** Fast MVP delivery with approachable copy and clean offline Devanagari typography.

## ADR-006: Optional BYOC Cloud Sync via Google Drive `appDataFolder` (Phase 2)
- **Context:** Users switching devices or clearing browser cache need a backup option without us hosting their personal health data.
- **Decision:** Use manual JSON Export/Import in MVP, and add optional client-side Google Drive `appDataFolder` sync in Phase 2.
- **Consequences:** User owns 100% of their data; zero backend database maintenance.

---