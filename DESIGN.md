# DESIGN.md — Visual Aesthetic & UX System

## 1. Visual Aesthetic: "Calm Digital Register"
ThodaFit feels like a clean, tactile notebook—not a neon gym dashboard. Generous whitespace, large thumb-friendly tap targets (minimum `44px × 44px`), subtle tactile borders, and zero visual clutter.

## 2. Complete Color Token Matrix (Zero Warning-Red Rule)
Warning red (`#EF4444`, `#DC2626`, `#B91C1C`, etc.) is strictly banned across all 5 themes. Over-calorie progress stays neutral/muted (`--progress-over`). Athletics `#B85A3A` is a warm track-clay terracotta accent (~`4.6:1` contrast against `#FFFFFF`); all soft-pill labels use `--accent-soft-text` (`>= 6:1` contrast).

| Token | `default` (Chill) | `army` (Defense) | `badminton` | `cricket` | `athletics` (Track Clay) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--bg-surface` | `#F8F9F7` | `#F2F3EE` | `#F4F9F6` | `#F9F8F3` | `#FAF6F4` |
| `--bg-card` | `#FFFFFF` | `#FAFBF8` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` |
| `--bg-muted` | `#EEF1EE` | `#E6E8E1` | `#E6EFEA` | `#EEEDE6` | `#F1EAE6` |
| `--border-subtle` | `#DCE2DC` | `#D1D5C9` | `#CEE0D7` | `#DDDCD2` | `#E4D7D1` |
| `--divider` | `#E8ECE8` | `#E0E3D9` | `#DDEAE3` | `#E7E6DD` | `#EDE3DE` |
| `--text-main` | `#1F2933` | `#242922` | `#1A2E26` | `#222921` | `#262120` |
| `--text-muted` | `#52606D` | `#545B50` | `#4D655B` | `#545C52` | `#615552` |
| `--accent-primary` | `#3E7C59` | `#4B5D3B` | `#1F7A5A` | `#2E6F40` | `#B85A3A` |
| `--accent-hover` | `#326649` | `#3E4D31` | `#186349` | `#255A34` | `#9F4B2F` |
| `--accent-on-primary` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` |
| `--accent-soft` | `#E6F2EC` | `#E4E9DF` | `#E1F3EC` | `#E6F0E8` | `#F5E5DF` |
| `--accent-soft-text` | `#235239` | `#334127` | `#14523C` | `#1E4D2B` | `#7A351E` |
| `--focus-ring` | `#3E7C59` | `#4B5D3B` | `#1F7A5A` | `#2E6F40` | `#B85A3A` |
| `--progress-track` | `#E2E8E3` | `#DCE0D5` | `#D8E7DF` | `#E0E2D8` | `#EBDED8` |
| `--progress-fill` | `#3E7C59` | `#4B5D3B` | `#1F7A5A` | `#2E6F40` | `#B85A3A` |
| `--progress-over` | `#7B8794` | `#757C70` | `#6B7F76` | `#757D73` | `#847570` |

### Dark Mode Semantic Tokens (`html[data-mode="dark"]`, Orthogonal to `data-theme`)
Calm, low-glare dark surfaces (`color-scheme: dark`, zero warning red) paired with each of the 5 sport themes:

| Token | `default` | `army` | `badminton` | `cricket` | `athletics` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--bg-surface` | `#111513` | `#121410` | `#0F1614` | `#121511` | `#161211` |
| `--bg-card` | `#181E1B` | `#1A1D17` | `#16201D` | `#191E18` | `#1F1A18` |
| `--bg-muted` | `#212925` | `#232720` | `#1E2C27` | `#222921` | `#2A2320` |
| `--border-subtle` | `#2B3630` | `#31372C` | `#293B35` | `#30392E` | `#3B302C` |
| `--divider` | `#242E29` | `#282D24` | `#21302B` | `#272F25` | `#302724` |
| `--text-main` | `#E8EEEA` | `#EAEDE7` | `#E6F0EC` | `#E9ECE7` | `#F0E9E6` |
| `--text-muted` | `#9EB0A5` | `#A6AD9F` | `#9BB3A9` | `#A2ABA0` | `#B7A8A2` |
| `--accent-primary` | `#5AA378` | `#7C9464` | `#45A882` | `#579F68` | `#D47654` |
| `--accent-hover` | `#6AB589` | `#8CA474` | `#56BB94` | `#67B079` | `#E08463` |
| `--accent-on-primary` | `#0D1611` | `#10140D` | `#0C1612` | `#0D140F` | `#1A0F0B` |
| `--accent-soft` | `#1D3026` | `#252E1E` | `#163228` | `#1C2F20` | `#38221A` |
| `--accent-soft-text` | `#A5DFBC` | `#C2D6AE` | `#9EE3C6` | `#A9E0B5` | `#F3B8A2` |
| `--focus-ring` | `#6AB589` | `#8CA474` | `#56BB94` | `#67B079` | `#E08463` |
| `--progress-track` | `#26312B` | `#2A3025` | `#23332D` | `#253024` | `#342824` |
| `--progress-fill` | `#5AA378` | `#7C9464` | `#45A882` | `#579F68` | `#D47654` |
| `--progress-over` | `#7F8D85` | `#868C80` | `#7A8E86` | `#828B80` | `#968781` |

*Pre-paint mode script reads `localStorage("thodafit_mode")`, falls back to `prefers-color-scheme: dark`, and defaults to `"light"` before hydration so dark mode never flashes white.*

## 3. Lightweight Theme Motifs (Inline Vector / CSS Only — Zero Photos)
Each theme applies a subtle (`opacity: 0.08–0.14`), non-distracting header strip or divider accent via `ThemeMotif.tsx` / CSS gradients—zero raster images or photographic backgrounds:
- **`default` (Chill):** Clean notebook top margin rule (1px `--divider` + soft dot grid edge accent).
- **`army` (Defense):** Minimal repeating diagonal chevron stroke along the `TopBar` bottom edge.
- **`badminton` (Court):** Fine geometric net/court-line SVG corner mark (`currentColor` using `--accent-primary`).
- **`cricket` (Pitch):** Centered dashed seam divider between cards (subtle stitched horizontal rule).
- **`athletics` (Track):** Twin parallel curved track lane stripes on the `TopBar` corner accent.

## 4. Pre-Paint Theme & Hydration Contract
- **No Wrong-Theme Flash:** `layout.tsx` includes a tiny synchronous inline script in `<head>` that reads `localStorage.getItem("thodafit_theme")` (strictly a non-authoritative visual cache synced whenever `profile` saves; wrapped in `try/catch`). If absent or invalid, it sets `data-theme="default"`.
- **No `/onboarding` Flash:** Because `ThodaFitDB` (IndexedDB) loads asynchronously on the client, `AppShell` renders a calm blank/skeleton register card (`--bg-surface` / `--bg-card`) while `profile === undefined` (`useLiveQuery` pending). Redirect to `/onboarding` ONLY once Dexie resolves explicitly to `null` (no profile record).

## 5. Typography & Devanagari Matra Safety
Fonts are loaded via **`next/font/google`** in `src/app/layout.tsx`, which downloads and **self-hosts** font assets at build time (zero runtime CDN requests; fully offline-capable once precached by Serwist):
- **Latin (`--font-inter`):** `Inter`, weights `["400", "500", "600", "700"]`, `display: "swap"`.
- **Devanagari (`--font-devanagari`):** `Noto_Sans_Devanagari`, weights `["400", "500", "600", "700"]`, `display: "swap"`.
- **Font Stack:** `font-family: var(--font-inter), var(--font-devanagari), system-ui, sans-serif`.
- **Type Scale & Matra Clipping Guards:**
  - Page Title: `1.25rem` (`20px`) Bold, `line-height: 1.4`
  - Card Heading: `1rem` (`16px`) SemiBold, `line-height: 1.45`
  - Body / Exercise Label: `0.9375rem` (`15px`) Regular, `line-height: 1.55`
  - Helper / Chill Message / Pills: `0.875rem` (`14px`) Medium, `line-height: 1.5`
  - **Devanagari Rule:** Never apply tight `leading-none` or fixed single-line heights (`h-8 overflow-hidden`) to buttons, pills, or chips containing Hindi text. Use `min-h-[44px] py-2 px-3` so upper/lower matras (`ी`, `ु`, `े`, `ॉ`) never clip.

## 6. Mobile Ergonomics & Spacing
- **Viewport:** `min-h-[100dvh]` (avoids mobile browser URL-bar jump).
- **Container:** Single-column mobile-first (`max-w-md mx-auto w-full px-4`), centered on desktop viewports against `--bg-surface`.
- **Card Rhythm:** `16px` internal padding (`p-4`), `16px` vertical gap (`space-y-4`), rounded corners (`rounded-2xl`), `1px solid var(--border-subtle)`.
- **Bottom Nav Clearance:** Persistent `BottomNav` has `min-h-[64px]` plus `padding-bottom: env(safe-area-inset-bottom)`. Main scroll area reserves `pb-[calc(88px+env(safe-area-inset-bottom))]` so content is never obscured behind the nav bar.
- **Tap Targets & Wrap Safety:** Every interactive control meets `min-w-[44px] min-h-[44px]`. Use `break-words` / `min-w-0` inside flex rows so long English or Hindi strings wrap cleanly with **zero horizontal overflow** at `360px` viewport width.
- **Focus & Keyboard:** All buttons, switches, and inputs render a crisp `2px` `--focus-ring` outline via `:focus-visible`. `ShadowBoxingModal` traps focus lightly, closes on `Escape`, and restores focus to its trigger button.

## 7. Calm Offline & Error UX Copy Tone
- **Offline State:** No "No Internet" banners or warning badges. The app works silently offline.
- **TTS Unavailable (Shadow Boxing):** Automatically falls back to large, high-contrast visual combo flashes + Web Audio bell + muted subtle label (*"Voice unavailable — visual cues active"*).
- **Invalid Backup Import:** Calm inline message using `--bg-muted` and `--text-main` (*"That file doesn't look like a valid ThodaFit backup. Your current data is untouched."*).
- **IndexedDB Unavailable / Quota Error:** Calm inline `ErrorFallback` card explaining browser storage is blocked or full (e.g., strict private mode), never a raw stack trace or red alert box.

---
