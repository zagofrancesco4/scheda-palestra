# CLAUDE.md — scheda-palestra

Static PWA with the weekly gym/run program. Deployed on GitHub Pages at `/scheda-palestra/`.
Only the repo owner edits data (push access). No backend.

## Status

- [x] F1 Setup — Vite + TS vanilla, ESLint + Prettier, git
- [x] F2 Data + navigation — schema validation, home, day view
- [x] F3 Exercise detail — anatomy map, 6 movement schemes, cues/errors, sheet/panel
- [x] F4 Rest timer, set tracker, presentation, print
- [x] F5 PWA + offline
- [x] F6 Deploy — live at https://zagofrancesco4.github.io/scheda-palestra/
- [x] F7 Final review — Lighthouse mobile (live) 100/100/100/100, LCP 1.5 s, CLS 0

## Commands

| Command                           | What                                                   |
| --------------------------------- | ------------------------------------------------------ |
| `npm run dev`                     | Dev server                                             |
| `npm run build`                   | `tsc --noEmit` + Vite build → `dist/`                  |
| `npm run preview`                 | Serve `dist/` (http://localhost:4173/scheda-palestra/) |
| `npm run typecheck`               | `tsc --noEmit`                                         |
| `npm run lint`                    | ESLint (flat config, typescript-eslint strict)         |
| `npm run format` / `format:check` | Prettier                                               |

## Architecture

- Vite + TypeScript vanilla, zero runtime dependencies. `base: '/scheda-palestra/'`.
- `public/data/scheda.json` — single source of truth, fetched at runtime (`import.meta.env.BASE_URL + 'data/scheda.json'`), validated at runtime.
- `src/main.ts` boot · `src/router.ts` hash router · `src/views/*` one file per route · `src/components/*` reusable DOM builders.
- `src/svg/anatomy.ts` — ONE front/back muscle map, each muscle `<path id="...">`, reused everywhere.
- `src/svg/movements/*.ts` — animated stick-figure schemes for the 6 main lifts only.
- `src/styles/tokens.css` (design tokens) · `base.css` (reset, type, layout) · `components.css`.

## Data schema (`public/data/scheda.json`)

```
atleta: { altezza_cm, peso_kg }
recuperi_default_s: { forza, composto, isolamento }        // seconds
giorni[7]: { id, nome, titolo, tipo: palestra|corsa|cardio|riposo, blocchi[] }   // LUN→DOM order
blocchi[]: { id (unique per day), nome, categoria: forza|composto|isolamento|cardio|mobilita,
             serie (int ≥1), reps (string), avvicinamento (int), recupero_s (int|null → category default),
             muscoli_primari[], muscoli_secondari[], superset_con (block id in same day | null),
             note, video ("" | https URL), carico_kg (number|null),
             distanza_km? (number|null), durata_min? (number|null) }   // optional extensions
```

- Muscle ids are a closed list in `src/lib/muscles.ts` (must match `<path id>` in the anatomy SVG):
  pettorali, deltoidi_anteriori, deltoidi_laterali, deltoidi_posteriori, bicipiti, tricipiti, avambracci,
  trapezi, dorsali, romboidi, lombari, core, glutei, quadricipiti, femorali, adduttori, abduttori, polpacci.
- `src/lib/validate.ts` checks everything and throws `SchedaError` with one line per problem
  (`giorni[0].blocchi[2].serie: atteso intero ≥ 1, trovato "6"`), rendered by `views/error.ts`.

### Derived values (`src/lib/calc.ts`)

- Volume = working sets per muscle, only categories forza/composto/isolamento. Primary muscles count the
  full `serie`; secondary tracked separately (shown as 35% bar), never added to the primary number.
- Duration per block: `durata_min` if set → else `distanza_km × 6'00"/km` (Z2 estimate) → else
  `serie × (40 s + rest)`. In a superset only the last exercise rests (others 0).
- Today = weekday in Europe/Rome (`Intl`), index 0 = LUN = `giorni[0]`.
- Weekly km = Σ `distanza_km` of cardio blocks named Run/Corsa.

## Exercise detail (F3)

- `components/detail.ts` renders one detail; `views/day.ts` shows it in a `<dialog class="sheet">` (bottom sheet,
  < 1024 px) or in the sticky side pane (≥ 1024 px, re-evaluated on media-query change). With no exercise
  selected the desktop pane shows the session's combined muscle map.
- Close: Esc / × / backdrop. If the detail was opened from its own list → `history.back()`, else (deep link)
  `location.replace(dayUrl)`. PREV/NEXT inside the detail use `location.replace` (no history growth).
- `svg/anatomy.ts`: ONE map, front + back, built once from polygon data (left half mirrored), cloned per use.
  Each region is `<path data-m="muscle">`; the first one carries `id="muscle"`. Pass `withIds=false` when
  several maps are on screen at once (presentation mode). Classes `is-p` (accent) / `is-s` (accent 35%).
- `svg/movements/engine.ts`: side-view stick figure from joint coords (`Pose`), start → end loop via SMIL
  (hold/move/hold/return, 3.2 s), grey ghost of the end pose, dashed bar path. Paused when
  `prefers-reduced-motion`. One file per lift, keyed by block id in `svg/movements/index.ts`:
  front-squat, rdl, military-press, weighted-pull-up, barbell-row, bench-press.
- `lib/coaching.ts`: 3 cues + 2 errors per block id (terse coach lines). New exercise → add an entry
  (missing entry = section hidden).

## Tracker, timer, presentation (F4)

- `lib/tracker.ts`: localStorage `scheda:sets` = `{ date: 'YYYY-MM-DD' (Rome), done: { 'dayId/blockId': boolean[] } }`.
  Different date → state discarded (daily reset). Emits `change` on `trackerEvents`.
- `lib/timer.ts`: localStorage `scheda:timer` = `{ end (epoch ms), total, label }` → survives view changes and
  reloads; ±15 s, stop. Checking a set starts it with `effectiveRest` (superset A = 0 → no timer).
- `lib/sound.ts`: AudioContext unlocked on the set tap; the double beep is **scheduled ahead** in WebAudio
  (so it fires on time even with throttled JS timers) and re-scheduled on ±15. `navigator.vibrate` at end.
- `components/rest-timer.ts`: single fixed bottom bar (`restTimer()` singleton). Moved INTO the open
  `<dialog>` (modal dialogs make the rest of the page inert) and back to `<body>` on close. "GO" state 6 s.
- `views/present.ts` `#/present`: 7 columns (scroll-snap below 1200 px), topbar hidden, per-day muscle map
  (`anatomy(..., withIds=false)`), FULLSCREEN (if supported) + PRINT. `@media print` (end of components.css):
  white theme, A4 landscape, week fits one page.

## PWA / offline (F5)

- `vite-plugin-pwa` (generateSW, `registerType: autoUpdate`, `skipWaiting` + `clientsClaim`), registered in
  `main.ts` (prod only). Manifest in `vite.config.ts`: standalone, theme/background #070708, icons 192/512
  (any + maskable, artwork inside the 80% safe zone) + SVG; `apple-touch-icon` 180 in `index.html`.
- Caching: app shell (`js,css,html,woff2,png,svg,webmanifest`) **precached** → cache-first.
  `data/scheda.json` is NOT precached: runtime **NetworkFirst** (`scheda-data`, 4 s timeout) → edits appear on
  reopen, last copy used offline. On the very first visit the data loads before the SW controls the page, so
  `main.ts` re-fetches it on `controllerchange` to warm the cache.
- New deploy → new SW activates immediately and the page reloads (autoUpdate).
- npm audit: 4 moderate in `workbox-build` → glob/minimatch (build-time only, not shipped).

## Deploy (F6)

- `.github/workflows/deploy.yml`: push to `main` (or manual) → `npm ci` → `validate` → `lint` → `build` →
  `actions/upload-pages-artifact@v5` → `actions/deploy-pages@v5`. Pages source = GitHub Actions.
- Invalid data fails the build → live site keeps the previous version.
- Live URL: https://zagofrancesco4.github.io/scheda-palestra/ . Repo coordinates in `src/lib/repo.ts`
  (owner read from `<owner>.github.io` at runtime). `#/edit` = phone editing guide (GitHub app / github.com).

## Known minor issues (F7, not fixed: cosmetic / out of our control)

- GitHub Pages serves assets with a 10-min cache TTL (Lighthouse "cache lifetimes" insight); the SW precache
  makes repeat visits instant anyway.
- Presentation mode: days with many secondary muscles look mostly bronze on the small maps.
- SVG gradient ids repeat when several anatomy maps are on screen (#/present): harmless, same definitions.

## Routes (hash)

`#/` home · `#/day/:dayId` · `#/day/:dayId/:blockId` (detail, F3) · `#/present` · `#/edit`

## Conventions

- Conventional commits: `feat:`, `fix:`, `style:`, `chore:`, `docs:`, `refactor:`. Atomic.
- Strict TS (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). No `any`.
- No UI framework, no runtime deps. SVG figures are original, hand-written.
- Work only inside this folder. No global installs / remote creation / push without user OK.

## Design system — v2: dark bronze, raised plates, 3D depth (industrial gym)

### Palette (all in `src/styles/tokens.css`)

| Token             | Value                       | Use                                                                     |
| ----------------- | --------------------------- | ----------------------------------------------------------------------- |
| `--bg`            | #070708                     | page                                                                    |
| `--surface-1/2/3` | #101113 / #17191C / #1F2226 | panels, wells, plate gradient                                           |
| `--text`          | #E6E4DF (chalk)             | primary text, also on bronze                                            |
| `--text-2`        | #8C8A85                     | secondary text on bg…surface-3 (never on bronze)                        |
| `--line`          | #26292E                     | flat dividers of STATIC elements                                        |
| `--steel`         | #3A4048                     | borders / relief of INTERACTIVE plates                                  |
| `--accent`        | #6B5A3E (dark bronze)       | surfaces & borders only (3.0:1 as text → never text)                    |
| `--accent-hi`     | #A88B5C (light bronze)      | active / focus / checked / today, primary muscles, load in movement SVG |
| `--run`           | #2F4A5C (steel blue)        | run & cardio indicators (surfaces only)                                 |
| `--on-hi`         | #070708                     | text on `--accent-hi`                                                   |

Contrast (WCAG AA, verified): text ≥ 12.6:1 on every surface, 5.23 on `--accent`, 6.34 on checked plate,
4.65 on CTA gradient top (#736241); text-2 4.63–5.84 on bg…surface-3; accent-hi 6.24 on bg (links, focus);
text on run badge 7.33; on-hi on accent-hi 6.24. Steel border 1.9:1 (< 3:1) is accepted: plates are
identified by gradient + shadow + chevron + AA-contrast labels.

### Interactive vs static (the main rule)

- **Interactive = raised metal plate**: `.btn .icon-btn .week__day .block__link .set .timer__btn .pager .pbtn .tab
.link-btn` share one selector list in components.css: `--plate-bg` (brushed + surface-3→surface-2 gradient),
  1 px `--steel`, `--plate-hl` inset highlight, `--elev-1`. All selectors in the list must have equal
  specificity (single class) so component modifiers (e.g. `.btn--accent`) can override.
- States: hover → `--accent-hi` border, `--ty: -2px`, `--elev-2` on a `::before` layer (opacity only);
  active → `--ty: 1px` + `--plate-press` inset; focus-visible → 2 px `--accent-hi` outline offset 2;
  checked/current (`.set[aria-pressed=true]`, `.week__day[aria-current]`, `.tab[aria-current]`) → sunk +
  `--plate-bg-on` bronze; selected card → sunk + accent-hi edge (no bronze fill, keeps text-2 legible).
- Plate transform = `translateY(var(--ty)) rotateX(var(--rx)) rotateY(var(--ry))` — states and tilt only
  change custom properties. Only transform/opacity are transitioned.
- CTA (only solid bronze, `--cta-bg`): `.btn--accent` (OPEN SESSION) and the rest timer bar.
- Static (stats, tags, section heads, volume table, superset box, kbd/code, columns): flat, `--line`, no shadow.
- Navigable cards show a `→` chevron. Category badges: bronze = STRENGTH, run blue = CARDIO.

### Depth / 3D (CSS + SVG only)

- `--elev-1/2/3` (short sharp + long soft shadow): plates < hover < sheet/pane/timer.
- Tilt: `components/tilt.ts`, `[data-tilt]` (exercise cards), ±4° (Y scaled down on wide cards), mouse only
  (`hover: hover` + `pointer: fine`), `will-change` only while hovered, off with reduced motion.
  Each `.block` has `perspective: 800px`. Touch: press state only.
- Sheet / desktop pane / timer: `panel-in` (translateZ + scale .96 → 1), `--elev-3`, backdrop
  `rgb(0 0 0/.6)` + `blur(6px)`.
- Big numerals: `--emboss` text-shadow (engraved). Brushed texture (`--brushed`) only on plates.
- Anatomy: per-muscle radial gradients (`ana-g-*`, stop colours from CSS classes), elliptical contact shadow.
  Movement SVG: contact shadow on the floor (`shadow` override per movement), ghost in `--steel`.

### Unchanged basics

- Grain ≤ 4%, 1 px grid lines (`--line`). Type: Oswald 700 UPPERCASE titles, JetBrains Mono, tabular-nums.
- Radius 2 px, 8 px grid, numbering `01 / 02`, gym copy (SETS, REST, Z2…), no emoji / motivational text.
- Motion 120–180 ms ease-out, no bounce; `prefers-reduced-motion` disables entrances, lift and tilt.
- Mobile-first 390 px, tap targets ≥ 44 px, iOS safe areas. Print: light theme, no shadows.
