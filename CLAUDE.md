# CLAUDE.md — scheda-palestra

Static PWA with the weekly gym/run program. Deployed on GitHub Pages at `/scheda-palestra/`.
Only the repo owner edits data (push access). No backend.

## Status

- [x] F1 Setup — Vite + TS vanilla, ESLint + Prettier, git
- [x] F2 Data + navigation — schema validation, home, day view
- [ ] F3 Exercise detail (anatomy map, movement animations)
- [ ] F4 Rest timer, set tracker, presentation, print
- [ ] F5 PWA + offline
- [ ] F6 Deploy (GitHub Actions → Pages)
- [ ] F7 Final review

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

## Routes (hash)

`#/` home · `#/day/:dayId` · `#/day/:dayId/:blockId` (detail, F3) · `#/present` (F4) · `#/edit` (F6)

## Conventions

- Conventional commits: `feat:`, `fix:`, `style:`, `chore:`, `docs:`, `refactor:`. Atomic.
- Strict TS (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). No `any`.
- No UI framework, no runtime deps. SVG figures are original, hand-written.
- Work only inside this folder. No global installs / remote creation / push without user OK.

## Design system — dark, raw, minimal (industrial gym)

- Colors: bg `#0B0B0B`, surfaces `#141414` / `#1C1C1C`, grid lines `#222`, text `#EDEDED`, secondary `#7A7A7A`, single accent rust `#D2402A`. No gradients, glass, neon.
- Texture: SVG noise ≤ 4% opacity, 1 px grid lines.
- Type: condensed bold UPPERCASE titles (self-hosted woff2); mono / tabular-nums for numbers. "6×3" is the dominant datum.
- Layout: radius 0–2 px, 1 px borders, 8 px grid, lots of empty space, exercise numbering `01 / 02`.
- Copy: short gym terms (SETS, REPS, REST, TOP SET, WARM-UP, Z2). No emoji, no motivational text.
- Motion: 120–180 ms ease-out, no bounce, honour `prefers-reduced-motion`.
- Contrast (WCAG AA, verified): text #EDEDED ≥ 14.5:1 on all surfaces; #7A7A7A only on bg (4.59);
  #8F8F8F on surfaces (≥ 5.27); accent #D2402A only for large text/fills/strokes (4.22 on bg);
  white on accent button with ≥ 19 px bold label (4.66).
- Fonts: Oswald 700 + JetBrains Mono 400/700 from @fontsource (woff2 latin, bundled by Vite).
- Mobile-first 390 px, tap targets ≥ 44 px, iOS safe areas, WCAG AA contrast.
