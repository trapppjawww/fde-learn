# fde-learn

The course site for the agent engineering / FDE curriculum: a **static** Next.js + MDX site
(React, TypeScript, Monaco for in-browser exercises). Private preview: local dev and static export
only, no deploy.

**What it never does:** accounts, auth, waitlists, analytics, cookies, browser storage, or any
field that accepts an API key. `npm run check:no-keys` enforces this in code.

## Run locally

```bash
npm install          # also copies Monaco into public/monaco (served locally, no CDN)
npm run dev          # http://localhost:3000
```

Static build (what "verified" means here):

```bash
npm run build        # next build -> out/ (plain HTML/JS/CSS)
npx serve@14 out     # or any static file server; optional
npm test             # exercise reference solutions pass, starters don't
npm run check:no-keys
```

Requires Node 20.9+. Build tested with Node 24, Next 16.4.6. Next's anonymous telemetry can be
turned off with `npx next telemetry disable` (it's build tooling; the site itself sends nothing).

## Where things live

| Path | What |
|---|---|
| `data/blueprint.json` | Snapshot of the curriculum blueprint (tracks, modules, stages, weights), read 2026-12-01 |
| `lib/curriculum.ts` | Stage membership, just-in-time setup map, prerequisites, Stage 1 order |
| `lib/content.ts` | Registry of modules with written content; everything else renders as an outline stub |
| `content/modules/*.mdx` | Lessons. Each exports `meta` = `{ lastVerified, verifiedWith, minutes, lab, changelog }` |
| `app/start/page.mdx` | L-min overview ("Start here") |
| `components/CodeExercise.tsx` | Monaco exercise shell; suites in `components/exerciseSuites.ts` (run in the browser only) |
| `app/modules/[slug]`, `app/tracks/[track]` | Statically generated module and track pages |

## Adding a module

1. Write `content/modules/<slug>.mdx` with an exported `meta` (set `lastVerified` only after its lab
   passes CI in `fde-labs`; add a changelog entry for every change).
2. Register it in `lib/content.ts`.
3. `npm run build`.

## Status (phase 1)

- Ready: **L-min** (L.1–L.4) with 4 in-browser exercises, paired with `fde-labs/labs/lab-0` (`lab-0-v1`).
- Outline stubs: every other module in Tracks L, T0, A–F, and capstones, from the blueprint.
