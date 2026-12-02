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

## Status

Ready modules have a lesson, in-browser exercises where they help, and a tagged lab in `fde-labs`.
Required tracks through Stage 3 are written. A8 remains an outline-only elective. Capstones are still outline.

- **Ready:** L-min (L.1–L.4, `lab-0-v4`); T0 (0.1–0.3); A1 with L.6 and L.7 (`a1-v2`); A2 with L.5 (`a2-v1`); E1 (`e1-v1`); D1 with L.8 (`d1-v1`); C1–C3 (`c1-v1`, `c2-v1`, `c3-v1`); A5 (`a5-v1`); D2 with L.9 (`d2-v2`); D3 with L.10 (`d3-v1`). **Stage 1 lessons and labs are complete**, including F1–F4 (ungraded field craft; no CI grade). Stage 2: A3 (`a3-v1`); C5 with L.11 (`c5-v1`); D4 (`d4-v1`); E2 (`e2-v1`); E3 (`e3-v1`). **Stage 2 lessons and labs are complete**, including F5–F6 (ungraded field craft; no CI grade). Stage 3: A4 (`a4-v1`); A6 (`a6-v1`); A7 (`a7-v1`); B1 (`b1-v1`); B2 (`b2-v1`); B3 (`b3-v1`); B4 (`b4-v1`); B5 (`b5-v1`); C4 (`c4-v1`); D2 injection arena (`d2-v2`); D5 governance (`d5-v1`) **Stage 3 required lessons and labs are complete** (A8 remains an elective).
- **F1–F6** are written (site modules, rubrics, self-assessment checklists, optional ungraded role-play in fde-labs; not run in CI). Field craft is complete in its blueprint places (F1–F4 in Stage 1, F5–F6 in Stage 2).
- CI is on main for both repos (recorded mode only, no secrets, `permissions: contents: read`). Labs verified 2026-12-01 on Python 3.10 and 3.12: https://github.com/trapppjawww/fde-labs/actions/runs/46768712961. Site `npm test` and `next build` verified 2026-12-01: https://github.com/trapppjawww/fde-learn/actions/runs/46767548884.
