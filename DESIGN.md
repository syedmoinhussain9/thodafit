# DESIGN.md — Visual Aesthetic & UX System

## 1. Visual Aesthetic: "Calm Digital Register"
ThodaFit feels like a clean, tactile notebook—not a neon gym dashboard. Generous whitespace, large thumb-friendly tap targets (minimum `44px × 44px`), and zero visual clutter.

## 2. Color Tokens (Zero Alarming Red Rule)
Warning red is strictly banned across all 5 themes. Over-calorie states or missed days simply stay neutral/muted.

| Theme (`data-theme`) | `--bg-surface` | `--bg-card` | `--text-main` | `--text-muted` | `--accent-primary` | `--accent-soft` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Default (Chill)** | `#F8F9F7` | `#FFFFFF` | `#1F2933` | `#616E7C` | `#3E7C59` | `#E6F2EC` |
| **Army / Defense** | `#F2F3EE` | `#FAFBF8` | `#242922` | `#5C6358` | `#4B5D3B` | `#E4E9DF` |
| **Badminton** | `#F4F9F6` | `#FFFFFF` | `#1A2E26` | `#526B61` | `#1F7A5A` | `#E1F3EC` |
| **Cricket** | `#F9F8F3` | `#FFFFFF` | `#222921` | `#5E665C` | `#2E6F40` | `#E6F0E8` |
| **Athletics / Olympic** | `#FAF6F4` | `#FFFFFF` | `#262120` | `#6B5E5B` | `#B85A3A` | `#F5E5DF` |

*Note: Each theme also defines a subtle vector border/icon accent (e.g., chevron for Army, court line for Badminton, seam divider for Cricket, track stripe for Athletics). Zero photographic backgrounds. Athletics `#B85A3A` is a warm track-clay terracotta accent, not a warning-red color.*

## 3. Typography
- **Latin (English):** `Inter` (self-hosted at build time via `next/font` for offline reliability; system fallback: `system-ui, sans-serif`).
- **Devanagari (Hindi):** `Noto Sans Devanagari` (self-hosted at build time via `next/font` so Devanagari renders crisply offline in Airplane Mode with zero runtime CDN calls).
- **Scale:**
  - Page Title: `20px` Bold (`1.25rem`)
  - Card Heading: `16px` SemiBold (`1rem`)
  - Body / Exercise Label: `15px` Regular (`0.9375rem`)
  - Helper / Chill Message: `14px` Medium (`0.875rem`)

## 4. Spacing & Layout
- Single-column mobile-first container (`max-w-md mx-auto`) centered on desktop viewports.
- Card padding: `16px`; vertical gap between cards: `16px`.
- Persistent bottom navigation bar (`64px` height) with 3 evenly spaced tabs.

## 5. Offline & Error UX States
- **Offline State:** No scary "No Internet" banners. The app works silently offline.
- **TTS Unavailable (Shadow Boxing):** If `window.speechSynthesis` is unsupported or muted, Shadow Boxing automatically switches to large, high-contrast visual combo flashes + Web Audio bell.
- **Invalid Backup Import:** Calm inline message (*"That file doesn't look like a valid ThodaFit backup. Your current data is untouched."*) using muted neutral styling.

---