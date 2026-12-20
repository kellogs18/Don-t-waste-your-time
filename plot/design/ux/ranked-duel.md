# UX Spec: Ranked duel (lobby → game → battle report)

> **Status**: Approved (guided) · implemented in `src/ui/screens/ranked.ts`, `game.ts`; logic in `src/meta/ranked.ts`
> **Author**: user + ux-designer
> **Last Updated**: 2026-12-20
> **Journey phase(s)**: Core loop (session 2 onward); mastery
> **Platform target**: Web PWA, phone portrait first; touch, mouse, keyboard
> **Accessibility**: Comprehensive / WCAG 2.2 AA
> **Patterns**: League Badge + Meter, Button (Primary/Secondary/Ghost), Static Board, Earned List, Screen Replace + Back, plus the HUD (`hud.md`)
> **Template**: UX Spec (flow)

---

## Purpose & Player Need

The player wants to **test their skill against an equal challenge and understand the result**. A duel gives both sides the same map, the same 25 cards in the same order and the same base rules. The outcome is decided only by placement choices. The flow serves three needs:
- **Before:** fair stakes, known in advance. Who am I playing? What can I win or lose?
- **During:** the normal HUD, with no rival score to chase.
- **After:** why I won or lost, in plain language, with a way to go again.

Offline, rivals are **computer players** and are always labelled as such. The 2.0 spec's success criterion "Do they understand why they won or lost?" is this flow's main job.

## Player Context on Arrival

- **Lobby:** arrives voluntarily from Battle, motivated, possibly mid-session after another duel. Mild competitive tension.
- **Game:** focused. The duel is saved after every move and can be left and resumed.
- **Report:** arrives automatically after placement 25. Emotional peak: elation or disappointment. The report must be kind on a loss ("So close") and specific on both.

## Navigation Position

`Battle → Ranked lobby → Game (ranked) → Battle report → (Rematch → Ranked lobby | Done → Battle)`. The report is also reachable later from Battle → "📜 Last battle report". No Tab Bar inside the flow.

## Entry & Exit Points

| Entry Source | Trigger | Player carries this context |
|---|---|---|
| Battle | Find a rival / Back to your rival | Ladder state; creates the pending match if none |
| Battle | Continue duel | Saved ranked game |
| Battle report | Rematch | Same rival, new map |
| Battle report | New rival | New pending match |
| Battle | Last battle report | History entry (read-only) |

| Exit Destination | Trigger | Notes |
|---|---|---|
| Game (ranked) | "⚔️ Start the duel" / "Continue" | Match stays pending until 25 placements |
| Battle | ← in lobby or game | Match stays pending; **no reroll**: returning shows the same rival and map |
| Battle report | 25th placement | Trophies, rewards and harvest applied once; record validated |
| Battle | "Done" / ← on report | — |
| Ranked lobby | "🔁 Rematch" / "⚔️ New rival" | Creates the next pending match |

## Layout Specification

### ASCII Wireframe: Lobby

```
┌──────────────────────────────────────┐
│ ←        RANKED                    ? │
│          Your rival                  │
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ (🤖)  Brass Badger               │ │  Rival card
│ │       COMPUTER RIVAL · COPPER    │ │  bot-tag (always)
│ │       Takes the best immediate…  │ │  tier blurb
│ │       🏆 498  [🥉 Bronze]         │ │
│ └──────────────────────────────────┘ │
│ ┌────────┐ ┌────────┐ ┌────────┐     │  Stakes
│ │  Win   │ │  Lose  │ │  You   │     │
│ │ +31 🏆 │ │ −19 🏆 │ │ 🏆 512 │     │
│ └────────┘ └────────┘ └────────┘     │
│ • Same map, same 25 cards, base rules │  Fine print (fairness)
│ • The rival sees only its own hand    │
│ • A started duel stays open (no reroll)│
│ • You can't drop out of a league…     │
│ [        ⚔️ Start the duel         ]  │  Primary big
└──────────────────────────────────────┘
```

### ASCII Wireframe: Battle report

```
┌──────────────────────────────────────┐
│ ←        RANKED                    ? │
│          Battle report               │
├──────────────────────────────────────┤
│ ┌──────────── Victory! ────────────┐ │  Verdict (win / loss / draw)
│ │   You          vs   Brass Badger │ │
│ │   104               (computer) 96│ │
│ │   +31 🏆 → 543 [🥉 Bronze]        │ │
│ │   🎉 Welcome to Silver league!    │ │  (promotion only)
│ └──────────────────────────────────┘ │
│ Why                                  │
│ • Your Markets scored 8 more (22 vs 14)│
│ • Their Parks scored 3 more (13 vs 10) │
│ • Your biggest one-move miss (estimate)…│
│ ┌ Building │ You │ Rival │ ± ┐        │  Breakdown table
│ │ Houses   │  9  │   6   │+3 │        │
│ │ …        │     │       │   │        │
│ │ Total    │ 104 │  96   │+8 │        │
│ [ your board ] [ rival board ]        │  Static Boards (mini)
│ ┌ Earned ─────────────────────────┐   │
│ │ Victory           🪙40 🪵12 🪨6  │   │
│ │ Village harvest   🪙12 🪵1       │   │
│ Match record checked on this device…  │
│ [🔁 Rematch] [⚔️ New rival] [Done]    │
└──────────────────────────────────────┘
```

### Layout Zones

- **Lobby:** header → rival card → stakes → fairness fine print → start.
- **Report:** header → verdict → Why → breakdown → boards → Earned → validation note → actions.

### Component Inventory

| Screen | Component | Pattern | Interactive |
|---|---|---|---|
| Lobby | Rival card (robot face, name, "Computer rival · tier", blurb, trophies, league) | League Badge | No |
| Lobby | Stakes (win, lose, you) | Data display with colour-vision glyphs | No |
| Lobby | Fairness fine print | List | No |
| Lobby | Start / Continue | Button (Primary, big) | Yes |
| Game | HUD (no 💡, no tutorial) | See `hud.md` | Yes |
| Report | Verdict (headline, versus numbers, trophy change, league, promotion, floor note) | League Badge | No |
| Report | Why bullets | List (plain language, generated from boards) | No |
| Report | Breakdown table (`scope=col` headers, visually hidden "Building" header) | Table | No |
| Report | Boards | Static Board (mini, `role="img"` with descriptions) | No |
| Report | Earned | Earned List | Link |
| Report | Validation note | Text | No |
| Report | Rematch / New rival / Done | Buttons | Yes |

### Information Hierarchy

- **Report:** outcome → scores → trophy change and league → *why* → detail table → boards → rewards → validation.
- **Lobby:** who → what's at stake → that it's fair → start.

## States & Variants

| State / Variant | Trigger | What Changes |
|---|---|---|
| New rival | No pending match | Lobby generates a rival in your trophy range (±60), tier from your league |
| Resume | Pending match with moves | Button: "Continue · building n of 25" |
| Rematch | From report | Same rival name, tier and trophies; new seed |
| Win / Loss / Draw | Final scores | Headline "Victory!" / "So close" / "A draw"; verdict border tint on win |
| Promotion | League index rises | "🎉 Welcome to {League} league!" |
| League floor | Loss at a protected floor | Trophy change 0; "League floor reached: no trophies lost." |
| Season rollover | First game in a new season | Season reward appears in Earned |
| History view | From Battle → Last battle report | No Earned block |
| Validation failure | Record fails replay (should be impossible) | Note shows the reason; the duel isn't counted (finishMatch throws; the game still saves) |
| First-ever duel without a practice game | Player chose "I know the rules" | No tutorial; one-line tip in the explanation line |

## Interaction Map

| Component | Action | Input | Feedback | Outcome |
|---|---|---|---|---|
| Start the duel / Continue | Activate | Tap / click / Enter / Space | Screen change | Game (ranked) |
| ← (lobby / game) | Activate | Same / Esc not bound | Screen change | Battle; match stays pending |
| Rematch | Activate | Same | Screen change | Lobby with same rival |
| New rival | Activate | Same | Screen change | Lobby with a new rival |
| Done | Activate | Same | Screen change | Battle |
| ? (rules) | Activate | Same | Screen change | Rules |
| see cards (Earned, when a card unlocks) | Activate | Same | Screen change | Cards |

## Data Requirements

| Data | Source System | Read / Write | Notes |
|---|---|---|---|
| Pending match (id, seed, rival) | `meta/ranked` | Read / Write (create) | Created once; persists until resolved |
| Rival result | `engine/bots` (deterministic from seed + match id) | Computed at finish | Same inputs → same board (server-reproducible) |
| Match records (yours, rival's) | `engine/match` | Write | Full spec fields; validated by replay |
| Trophies / league / floor / peak | `meta/leagues`, `meta/ranked` | Write | Applied once per match |
| Rewards + harvest | `meta/state` claims | Write | Idempotent per match id |
| History (20 + 20 per Library level) | `meta/ranked` | Write | — |

## Events Fired

No analytics. Persistent state changes: match created (lobby), match resolved (25th placement: trophies, W/L/D, history, wallet, cards unlocked by league). All writes happen in `recordFinished` → `onGameFinished` before the report renders.

## Transitions & Animations

- **Lobby → game → report:** instant screen replace.
- **Report:** static. The promotion line is text, not confetti (no motion needed). The final placement popup plays on the board before the report (900 ms; 250 ms reduced).

## Input Method Completeness Checklist

**Touch**
- [x] All buttons ≥ 44 px
- [x] Stakes and verdict are display-only

**Mouse**
- [x] Hover on buttons
- [x] Nothing hover-only

**Keyboard**
- [x] Tab order follows reading order
- [x] Board uses Roving Grid
- [x] Focus visible
- [ ] Esc doesn't go back from the lobby; the back button is the only exit. Acceptable (Esc is reserved for deselect / close dialog)

**Gamepad**: not supported.

## Accessibility

- **Honesty:** the rival is labelled as a computer in the rival card ("Computer rival · tier"), the verdict ("(computer)") and the report.
- **Breakdown table:** proper headers (the first column header is visually hidden "Building"). The ± column is sign + colour + ▲▼ (assist).
- **Boards:** static boards expose row-by-row descriptions.
- **Why bullets:** complete sentences, no charts needed. The one-move miss is labelled "(estimate)".
- **Cognitive load:** stakes shown before starting; the floor rule explained in the lobby; no time pressure at any point.

## Localization Considerations

- **Rival names:** generated from word lists (Clockwork, Brass, … × Badger, Wren, …); translate the lists, keeping "not a human name" as the rule.
- **Why bullets:** built from templates with numbers ("Your {Buildings} scored {n} more ({a} vs {b})"); plural forms and word order need ICU-style messages. **HIGH PRIORITY**.
- **Stakes tiles:** short labels ("Win", "Lose", "You"); German "Verlieren" fits at 320 px.
- **Verdict headlines:** ≤ 12 characters in English; allow wrap.

## Acceptance Criteria

- [ ] The lobby opens in under 100 ms; the report renders in under 300 ms after the 25th placement (the rival simulation is ≤ 10 ms).
- [ ] Leaving a duel at any point and returning shows the same rival and board; "Find a rival" never replaces an unfinished match.
- [ ] The rival is labelled as a computer player on the lobby and the report.
- [ ] The trophy change shown in the lobby's Win/Lose tiles matches the change applied after the result (same rival, same trophies).
- [ ] The report's Why section lists at least the largest category difference and, when one exists, the biggest one-move miss labelled as an estimate.
- [ ] Rematch keeps the rival's name and tier and changes the map.
- [ ] The match record validates by replay (status "valid"); tampering with any placement or the score makes validation fail with a reason (unit-tested).
- [ ] Losing at a league floor shows "no trophies lost" and the league is unchanged.
- [ ] axe-core: 0 serious/critical violations on lobby and report.

## Open Questions

- Show the rival's board progressively after the duel (a replay) to teach *how* they scored? It would help "understand why", but adds UI. Candidate for the online release, when rivals are real players.
- Should a draw (equal score) be broken by a tiebreak (e.g. fewer negative tiles)? Currently a draw = +5.
- Player journey map missing (shared open question).
