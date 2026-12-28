### 10. `TASKS.md`

```markdown
# TASKS.md — Phased Vertical-Slice Implementation Checklist

## Phase 0: Project Scaffold & Offline Shell
- [ ] Initialize Next.js (App Router) with strict TypeScript (`strict: true`) and Tailwind CSS.
- [ ] Configure `Serwist` PWA manifest (`ThodaFit`, standalone mode, app icons) and service worker precaching.
- [ ] Implement the 5 `data-theme` CSS variable palettes (`default`, `army`, `badminton`, `cricket`, `athletics`) in `globals.css` with zero red tokens.
- [ ] Build the mobile-first layout shell and 3-tab bottom navigation (`Today`, `My Stuff`, `Profile`).

## Phase 1: Runnable Core (`/src/core` + `Dexie.js`)
- [ ] Define all strict interfaces in `/src/core/types/models.ts`.
- [ ] Author production Layer 1 bilingual JSON catalogs (`exercises.json`, `desi_foods.json`, `messages.json`, `sports_guide.json`).
- [ ] Implement pure engines: `bmiBmr.ts`, `chartGenerator.ts` (70-30 rule), `naturalSwap.ts`, `shadowBoxing.ts`, `catalogMerger.ts`.
- [ ] Implement `/src/lib/db.ts` (`Dexie.js` 6-table schema) and `/src/lib/backup.ts` (JSON Export/Import).
- [ ] Write and pass Vitest unit tests for all `/src/core/engines`.

## Phase 2: Honest Onboarding Flow (`/onboarding`)
- [ ] Build 4-step onboarding wizard (BMI/BMR with honest disclaimer → Veg/Non-Veg & activity → Equipment picker → Sport theme live preview).
- [ ] Wire auto-redirect from `/` to `/onboarding` when `profile` is empty, and back to `/` on save.

## Phase 3: Tab 1 — Today Register (`/`)
- [ ] Build `TopBar` (local SVG avatar, greeting, `EN / हिं` toggle, `SickMode` toggle).
- [ ] Build `ChillMessageBanner` wired to triggers (sweets, sleep, return gap, low battery, sport facts).
- [ ] Build `MoveCard` (70-30 checklist, `LowBatteryToggle`, auto-expanding `YogaCoolDownCard` + 2-min meditation timer).
- [ ] Build `/src/lib/audioAdapter.ts` (Web Speech API + Web Audio API bell) and `ShadowBoxingModal`.
- [ ] Build `EatCard` (calm macro bar, one-tap desi food chips, sweets celebration trigger, inline `NaturalSwapCard` for supplements).
- [ ] Build `WalkAndSleepCard` (manual duration + 3 pace pills, 4–12 hr sleep slider).

## Phase 4: Tab 2 (`My Stuff`) & Tab 3 (`Profile`)
- [ ] Build `Khel Ki Pathshala` 1-minute sport guide reader inside `/my-stuff` (Tennis, Badminton, Cricket, Boxing in EN/HI).
- [ ] Build Layer 2 customizer forms in `/my-stuff` (custom foods, custom exercises, custom messages, hide default toggles).
- [ ] Build `/profile` (5 local SVG avatars, editable BMI/equipment/sport theme, Export/Import JSON buttons).

## Phase 5: Offline QA & Vercel Release
- [ ] Execute full `TEST_PLAN.md` (unit, integration, Airplane Mode offline reload, SpeechSynthesis fallback, corrupted backup handling).
- [ ] Run `npm run typecheck` and `npm run build` with zero warnings or errors.
- [ ] Deploy to Vercel and verify PWA installation on mobile Chrome/Safari.

## Phase 6: Post-MVP (Optional BYOC & Android Port)
- [ ] Add optional Google Drive `appDataFolder` sync adapter (`driveSyncAdapter.ts`) in Profile.
- [ ] Port UI shell to React Native + Expo reusing `/src/core` verbatim.

```