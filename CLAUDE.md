# CLAUDE.md — scheda-palestra

Static PWA with the weekly gym/run program. Deployed on GitHub Pages at `/scheda-palestra/`.
Only the repo owner edits data (push access). No backend.

## Status

- [x] F1 Setup — Vite + TS vanilla, ESLint + Prettier, git
- [ ] F2 Data + navigation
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
giorni[]: { id, nome, titolo, tipo: palestra|corsa|cardio|riposo, blocchi[] }
blocchi[]: { id, nome, categoria: forza|composto|isolamento|cardio|mobilita,
             serie, reps (string), avvicinamento, recupero_s (null → category default),
             muscoli_primari[], muscoli_secondari[], superset_con (id|null),
             note, video (url|""), carico_kg (number|null) }
```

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
- Mobile-first 390 px, tap targets ≥ 44 px, iOS safe areas, WCAG AA contrast.
