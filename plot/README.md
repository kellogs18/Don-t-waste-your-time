# Plot

**Build a little world. Make it yours.**

A cozy daily city-building puzzle. Every UTC day everyone gets the same 27-card deck and builds a miniature town on a 5×5 grid. Compare scores, challenge friends with a link, and collect themes and building skins just by playing.

Vite + TypeScript, plain DOM + CSS (canvas only for share images), no UI framework. Installable PWA, works offline, static hosting, no backend.

## Run it

Requires Node 20+.

```bash
cd plot
npm install
npm run dev        # http://localhost:5173 (also on your LAN, for testing on a phone)
npm test           # 71 unit tests (Vitest)
npm run typecheck
npm run sim        # balance simulation, 10,000 games per bot (~15 s); see BALANCE.md
npm run build      # static site in dist/
npm run preview    # serve dist/ at http://localhost:4173 (service worker active)
```

The service worker only registers in production builds, so test offline behaviour with `build` + `preview`.

## Deploy

The build is a plain static folder (`dist/`) with relative paths. It works at a domain root or under a sub-path.

- **GitHub Pages:** in the repo, Settings → Pages → Source: *GitHub Actions*. Then Actions → **Deploy Plot to GitHub Pages** → *Run workflow* (`.github/workflows/plot-pages.yml`). It runs the tests, builds and publishes. It's manual-trigger only, by design.
- **Netlify:** new site from this repo, **base directory `plot`**. `netlify.toml` supplies the build command and publish dir, and stops `sw.js` from being cached. Or drag `plot/dist` onto Netlify Drop.
- **Anywhere else:** upload `dist/` to any static host. Serve `sw.js` with `Cache-Control: no-cache` so updates arrive promptly.

## How it plays

- 25 placements fill the grid. Hand of 3; place one, draw one. The last 2 cards of the 27 are never drawn. One undo of the last move.
- Orthogonal adjacency. The score always covers the whole board. Previews are `projectedBoardScore − currentBoardScore`, and the explanation lists every existing building whose score changed.
- Rules (shipped values; see BALANCE.md for the single change from v1):

| Building | Scores |
|---|---|
| House | 1, +2 per adjacent Park, −2 per adjacent Factory |
| Farm | **2** per other Farm in the same row (v1: 1) |
| Market | 2 × distinct building types among neighbours |
| Factory | flat 3 |
| Park | 1 per adjacent non-Park (max 3) |
| Well | doubles its highest-scoring neighbour. Each building can be doubled once; Wells resolve in reading order and take their next-best neighbour if the best is taken. Ties → first in reading order. Only positive scores are doubled. |

## Modes and social features

- **Daily:** seed = UTC date → cyrb53 hash → mulberry32 → Fisher–Yates over the weighted deck. The first *finished* daily is official: result stored once and never overwritten, saved to the gallery, counted toward the streak. Later plays are practice.
- **Streak + freezes:** +1 freeze token per 7-day streak (max 2). A missed day spends a token instead of resetting. If you've missed more days than you have tokens, the streak restarts and **tokens are kept**.
- **Free play:** random seed, unlimited. Cities can be saved to the gallery manually.
- **Friend challenges:** `#challenge=<base64url JSON>` carrying rules version, seed, id, optional name, message and self-reported score. Recipients get the identical deck. Links are validated (size, charset, types, seed format, id ↔ seed check, supported rules version, text cleaned of control/bidi characters and only ever rendered as text). Challenge games never touch official daily results or streaks. **Without a backend, shared scores are self-reported and can't be verified;** the UI says so.
- **Share cards:** 1080×1350 PNG drawn locally on a canvas. Shared via Web Share with files where supported, otherwise text share, clipboard copy or image download. Text fallback: `Plot #N — 64 pts` + 5 emoji rows.
- **No leaderboards.** `src/social/leaderboard.ts` is a typed, clearly labelled extension point (`leaderboardProvider = null`) for a future connected version. The UI renders nothing leaderboard-related.

## Cosmetics

6 city themes, 6 backgrounds, an alternate skin per building, 6 decorations. All unlocked by **achievements** (cosmetic-only rewards) or free from the start. `src/cosmetics/entitlements.ts` defines an `EntitlementSource` interface: V1 has a `free` source and an `achievement` source. A future payment-backed source could implement the same interface. **There is no payment code, no purchase button, no loot boxes, no energy system, no ads.** The rules engine (`src/engine`) never imports cosmetics, so they can't affect scores or odds.

## Architecture

```
src/engine/     pure rules: deck/PRNG, scoring, game state transitions, analysis, explanations, names, version
src/storage/    namespaced localStorage (never throws; quota-aware), streak logic, stats, persistence
src/social/     challenge links (encode/validate), leaderboard extension point
src/cosmetics/  catalog, achievements, entitlements
src/ui/         DOM screens, SVG art, share-card renderer, themes
sim/            headless balance simulation
tests/          Vitest: scoring (all buildings, edges/corners, Well ties), PRNG/deck determinism,
                game length/undo, streaks across missed days + month/leap-year boundaries, challenge
                validation, persistence (daily never overwritten, gallery quota), cosmetics, explanations
```

Storage keys are `plot.v1.<namespace>`: `save.{daily,replay,free,challenge}`, `daily.results`, `stats.records`, `streak`, `gallery`, `cosmetics.owned`, `cosmetics.selected`, `achievements`, `settings`. Settings → *Reset all local data* removes them all (with confirmation).

Privacy: no backend, no accounts, no analytics, no tracking, no third-party requests. Everything stays on the device.

## Known limitations

- **Scores in challenge links are self-reported.** Anyone can edit a link. There's no way to verify them without a server.
- **Daily integrity is honour-system.** Clearing site data or changing the device clock lets someone replay "officially". Nothing to win, so not defended against.
- **localStorage is per-browser and per-device.** No sync. Private-browsing modes may discard it on close (the app falls back to memory for the session). Very old gallery entries are dropped past 200 cities or when storage is full.
- **Rules version is pinned in links and results.** If scoring values change, `GAME_VERSION` must be bumped. Older challenge links are then refused with an explanation rather than silently giving a different game.
- **Share images** use Web Share with files where the browser supports it (most mobile browsers). Desktop browsers generally get copy/download instead.
- **The "missed opportunities" analysis** is a one-step greedy comparison, an estimate rather than true regret, and the UI labels it that way.
- **Emoji in the text share** render differently per platform. The image card uses the game's own SVG art.
- **Fonts:** uses the system rounded font where available (SF Pro Rounded on Apple). No web font is bundled, to stay offline-first and light.
- Tested in Chromium (desktop + mobile emulation). Not yet tested on real iOS Safari or Firefox devices.
