# Plot 2.0: what's built, what's not, and why

The 2.0 spec splits delivery into **Prototype** (offline loop with simulated opponents), **Online release** and **Expansion**. This build is the Prototype, complete and offline. Online features need a server and are left as typed extension points, never faked.

## Built (offline prototype)

| Spec item | Where | Notes |
|---|---|---|
| Ranked duel, same deterministic scenario for both sides | `src/meta/ranked.ts`, `src/ui/screens/ranked.ts` | Seed + ruleset version = scenario. Rival plays the same seed. Base rules only. |
| Simulated asynchronous opponents | `src/engine/bots.ts`, `src/meta/rivals.ts` | 7 tiers, one per league. Always labelled "Computer rival", machine names, robot portrait. They see only their hand. |
| Trophies, 7 leagues, 4-week seasons, no punitive resets, peak records | `src/meta/leagues.ts` | Floor protection within a season; soft reset trims only above Silver by half; all-time and per-season peaks kept; season rewards once each. |
| Match record (match id, scenario id + version, player id, seed, placements, score, objective results, timestamp, validation status) | `src/engine/match.ts` | `validateMatch` replays from the seed; pure and server-ready. `npm run validate-match -- file.json` is the server reference. |
| Battle report with score difference and strategic breakdown, rematch | `src/ui/screens/ranked.ts` | Per-category table, both boards, plain-language reasons, biggest one-move miss (labelled an estimate). |
| No rerolling | `beginRanked` | A started duel stays open until finished. |
| Daily challenge, streak, rewards | existing daily + `ECONOMY.rewards.dailyFirst/dailyStreakWeek` | Daily leaderboard waits for online. |
| Friendly challenge, no trophy loss | existing links + one-time reward | Unchanged and still unofficial. |
| Campaign unlocks variants and districts | `CARD_UNLOCKS`, `DISTRICTS` | Each chapter unlocks 2 cards; chapters 2, 5 and 7 open districts; Bellwater the Waterworks, Old Station the Festival Square. |
| Persistent village: Town Hall, 2 Houses, Farm; Market, Workshop, Park, Factory, Waterworks, Station, Library, Museum, Festival Square | `src/meta/village.ts`, `src/ui/village-art.ts` | Levels, costs, production, unlock requirements. Isometric SVG. Production pays out after every finished game, so there are no timers. Never imported by the engine. |
| Economy: Coins, Timber, Stone, Community Points | `src/meta/economy.ts` | All values in one config, tested for integers, ordering and pacing. |
| 18 card variants, base six for everyone | `src/engine/variants.ts`, `src/meta/cards.ts` | Casual free play only. Earned by story/leagues or crafted at the Workshop. Balanced to ±5.4% (BALANCE.md). |
| Weekly challenge | `src/meta/weekly.ts` | One map per week, base rules, personal target. "Community" weekly needs a server. |
| Profiles, village visits | `src/ui/screens/community.ts`, `src/social/visit.ts` | Profile is local. Visits travel in a validated link (Railway Station). |
| Five destinations: Battle, Village, Campaign (Story), Cards, Community | `src/ui/shell.ts` | Bottom tab bar, hidden during games. |

## Not built, deliberately

- **Authentication, cloud saves, server matchmaking, server validation, friends lists, leaderboards, communities, shared construction projects.** All need a backend. `src/social/online.ts` defines the interfaces with null providers, and the Community tab lists them as "Coming with online play". No fake players, numbers or progress bars stand in for them.
- **Live chat.** Out of scope, per the spec.
- **Monetization.** No store or checkout. The existing `EntitlementSource` interface (`src/cosmetics/entitlements.ts`) is where a cosmetic-only purchase source would plug in later. Cards are never sold.
- **Seasonal passes and advanced village customization** belong to Expansion.

## Fairness rules, enforced in code

- The ranked, daily, weekly, challenge and story modes construct games without a loadout (`newGame` drops it outside free play), and their scoring uses the base config.
- Village, cards, resources and friendships are never read by the engine's scoring.
- Casual variant games don't count toward score achievements.
- An offline ranked result is checked by full replay on the device. That proves internal consistency, not honesty; anyone can edit local storage. Real competitive integrity needs the server step.

## Measuring the success criteria

The spec measures success by behaviour (multiple battles per session, next-day return, caring about the village, understanding results, friend challenges, play after unlocks). Earlier briefs ruled out analytics, so this build collects none. Checking those criteria needs either opt-in analytics in the online release or moderated playtests. My recommendation is playtests first: five to eight people, a week each, with a short diary and an exit interview.

## Pacing (simulated)

A player averaging a 50% ranked win rate who always buys the cheapest available build or upgrade: first new building after 1 game, 5 actions by game 10, 20 by game 55, and a fully maxed village at about game 220. All numbers live in `ECONOMY` and `BUILDINGS_V`; a test keeps first-build ≤ 4 games and full village between 150 and 1,500 games.
