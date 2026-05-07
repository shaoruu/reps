# reps

A Zetamac-style mental arithmetic trainer set as an editorial exam paper.
Vite + React + TypeScript + IndexedDB.

## run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

## design direction

- Parchment background, ink black, a single vermillion accent.
- Display: _Fraunces_ (variable, italic, with proper OpenType `lnum` + `tnum`).
- Chrome: _JetBrains Mono_ (small caps, tabular figures).
- Hairline rules, ledger-style recent solves, single-line tick-bar timer, paper grain.

## controls

- `return` &mdash; begin / restart
- type &mdash; answer auto-advances on correct value
- `esc` &mdash; halt session
- `cmd-k` / `ctrl-k` &mdash; command palette

## pages

Three real pages, one renders at a time:

- **game** &mdash; timer, equation, ledger of recent solves, begin/halt button
- **records** &mdash; current and longest streaks, lifetime stats
- **settings** &mdash; operator toggles, ranges, duration presets (`30s` / `1m` / `2m` / `5m`)

Navigating away from `game` mid-exam halts the session cleanly &mdash; the
in-progress session is still recorded as `isCompleted: false` so you can
inspect abandoned attempts later.

## persistence

Every session you complete (or halt) is written to **IndexedDB**
(`reps` database, `sessions` store). Records, streaks, and lifetime stats
are computed on the fly from this single source of truth &mdash; no
derived caches.

The exam configuration is persisted to `localStorage` under `reps.config.v1`.

## sharing

Settings are encoded into the URL query string so configs are shareable.
Format: `?t=120&o=asmd&a=2-100&s=2-100&m=2-12&d=2-12` where
`t`=duration, `o`=enabled-operator-letters (`a`/`s`/`m`/`d`), and
`a`/`s`/`m`/`d`=range as `lo-hi`. URL beats `localStorage` on load, so
a shared link wins over the recipient's saved settings.

The cmd-k palette has a `copy share link` command.

## command palette

- `begin exam` / `halt exam`
- `go to game` / `go to records` / `go to settings`
- `copy share link`
- `export archive` &mdash; pretty-printed JSON of all sessions
- `import archive` &mdash; merge sessions from a JSON file (by id)
- `clear archive` &mdash; permanently delete all sessions

## structure

```
src/
  App.tsx                  composition root, page state, palette wiring, global keys
  main.tsx                 React root
  types.ts                 Operator, Config, Problem, Solve, Session, Records, Streaks, Page
  styles/global.css        tokens, type, paper grain, lining + tabular nums
  lib/
    config.ts              localStorage-backed config + defaults + duration presets
    problem.ts             generators (-, / always yield clean integers)
    db.ts                  idb-typed wrapper (sessions store, by-startedAt index)
    streaks.ts             local-day streak math
    records.ts             pure record computation from sessions[]
    dataio.ts              JSON export / strict import validation
    url.ts                 query-string config serialization + share-link builder
  hooks/
    useConfig.ts           URL-aware, localStorage-backed config
    useGame.ts             status, ticker, history, submit, onSessionEnd callback
    useSessions.ts         IDB-backed sessions + memoised records & streaks
  components/
    Masthead.tsx           wordmark + page tabs + cmd-k
    LeaderRow.tsx          time / progress bar / solved
    Paper.tsx              the equation + answer line
    Ledger.tsx             recent solves with seconds
    Settings.tsx           operator toggles + ranges + duration presets
    Summary.tsx            end-of-session marks
    Records.tsx            streaks + lifetime records
    Colophon.tsx           primary action button
    Palette.tsx            command palette (cmd-k)
    Toast.tsx              transient inline message
```

Subtraction is generated as `(a + b) - a` and division as `(a * b) / a`,
so answers are always non-negative integers in the configured range.
