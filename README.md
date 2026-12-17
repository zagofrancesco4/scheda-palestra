# scheda-palestra

Weekly gym + run program as an installable, offline-first PWA. Vite + TypeScript, no UI framework, zero runtime dependencies.

**Live:** https://zagofrancesco4.github.io/scheda-palestra/

```sh
npm install
npm run dev                       # http://localhost:5173/scheda-palestra/
npm run validate                  # check public/data/scheda.json
npm run build && npm run preview  # http://localhost:4173/scheda-palestra/
```

## Updating the program

Edit `public/data/scheda.json` (from the GitHub app or github.com) and commit to `main`.
GitHub Actions validates the file, builds and deploys in 1–2 minutes; the app picks up the new data on next open.
Step-by-step guide inside the app at `#/edit`.

See `CLAUDE.md` for architecture, data schema and design system.
