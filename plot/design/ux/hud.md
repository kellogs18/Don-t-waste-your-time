# HUD Design: the game board screen

> **Status**: Approved (guided) · implemented in `src/ui/screens/game.ts`
> **Author**: user + ux-designer
> **Last Updated**: 2026-12-20
> **Platform targets**: Web PWA. Phones 320–430 px wide (portrait) are primary; tablets and desktop centre a column ≤ 520 px. Touch first, plus mouse and keyboard. No gamepad.
> **Accessibility tier**: Comprehensive / WCAG 2.2 AA (see `design/accessibility-requirements.md`)
> **Patterns used**: Select-then-Place, Score Preview, Two-Tap Commit, Placement Popup, Explanation Line, Story Line, Single Undo, Placement Hint, Roving Grid, Goals Panel, Icon Button (see `interaction-patterns.md`)
> **Template**: HUD Design

Plot has one gameplay screen, shared by every mode (ranked, daily, weekly, free play, friend challenge, story chapter). This spec is that screen's HUD: everything around and on the board.

---

## HUD Philosophy

**Decision-dense, chrome-light.** Everything a player needs for *this* placement is on screen without asking: the three cards, the board, the value of every empty lot and the running score. Nothing else competes with the board. Context that's useful but not needed for the next tap (rules, story goals, what neighbours changed) sits one tap away or in a single explanation line.

The test for any new HUD element is whether it changes which lot the player picks *now*. If not, it belongs on demand.

---

## Information Architecture

### Full Information Inventory

| # | Information | Source | Modes |
|---|---|---|---|
| 1 | The 3 cards in hand (type, name, rule) | Game state | All |
| 2 | The board: 25 lots, buildings, per-building points | Game state + scoring | All |
| 3 | Running score | Scoring | All |
| 4 | Score change for every empty lot (selected card) | Scoring (preview) | All (setting) |
| 5 | Which neighbours change, and why | Explanation engine | All |
| 6 | Turn (building n of 25) | Game state | All |
| 7 | Cards left in the deck | Game state | All |
| 8 | Undo availability | Game state | All |
| 9 | Mode / context (Daily #N, Ranked vs rival, Chapter) | Mode | All |
| 10 | Rules reference | Rules text | All |
| 11 | Well doubling (which building a Well doubles) | Scoring | All |
| 12 | Story goals progress (n/4) | Story engine | Story |
| 13 | Character dialogue | Story engine | Story |
| 14 | Placement hint | Analysis (greedy) | Free play, story |
| 15 | Card variant names / rules | Loadout | Free play with cards |
| 16 | Points of the last move (+N) | Scoring | All |
| 17 | Tutorial guidance | Tutorial | First non-ranked game |
| 18 | Rival's score | — | Ranked: deliberately *not* shown during play |

### Categorization

| Category | Items | Why |
|---|---|---|
| **Must Show** | 1, 2, 3, 6, 8 | Needed for every decision or for confidence (score, progress, undo) |
| **Contextual** | 4 (card selected), 5 (hover/armed/after a move), 11 (×2 mark on a doubled tile), 13 (story event), 14 (after 💡), 16 (after a move), 17 (first game), 7 (wide screens only) | Only relevant at a moment |
| **On Demand** | 10 (? rules), 12 (🎯 goals panel, count always visible), 15 (card text in the hand; full rule on tap of a built tile) | Reference, not decision-critical |
| **Hidden** | 18 | Showing the rival's score mid-game would change ranked play into chasing a number; the battle report reveals it |

Conflict check: the Must Show list has 5 items for a "chrome-light" philosophy, which is consistent. The board itself carries 2, 3 and 11.

---

## Layout Zones

Chosen arrangement: **single column, thumb-weighted** (decisions at the bottom, read-outs at the top). Alternatives considered:
- **Hand on the side (landscape):** rejected, because phones are held portrait and side hands fail at 320 px.
- **Score inside the board frame:** rejected, because it competes with tile badges.

```
┌──────────────────────────────────────┐
│ ←      PLOT                        ? │  Zone A · Header: back, mode title, rules
│        Ranked · vs Brass Badger      │
├──────────────────────────────────────┤
│ Score 42   Building 9 of 25  [🎯3/4] │  Zone B · Score bar: score, progress,
│            17 cards left  [💡] [↶ Undo]│          goals (story), hint (casual), undo
├──────────────────────────────────────┤
│ ┌──┬──┬──┬──┬──┐                     │
│ │🏠│+3│🌳│−2│+1│   (decorative verge)│  Zone C · Board: 5×5 tiles ≥ 56 px,
│ ├──┼──┼──┼──┼──┤                     │          previews on empty lots,
│ │  │  │🏭│  │  │                     │          badges on built ones
│ │ … 5 rows …   │                     │
│ └──┴──┴──┴──┴──┘                     │
├──────────────────────────────────────┤
│ +5: Park 3 · Houses +2               │  Zone D · Explanation / story line (1–3 lines)
│ (or: 👩 Clara: "Two cottages share…") │
├──────────────────────────────────────┤
│ ┌────────┐ ┌────────┐ ┌────────┐     │  Zone E · Hand: 3 cards, full width,
│ │  🏠    │ │  🌳    │ │  🏪    │     │          ≥ 64 px tall, thumb zone
│ │ House  │ │ Park   │ │ Market │     │
│ └────────┘ └────────┘ └────────┘     │
└──────────────────────────────────────┘
```

**Narrow screens (≤ 420 px) with 🎯 or 💡 present:** progress shortens to "9/25" (the full "Building 9 of 25" stays in the accessible name), the deck count hides, and Undo becomes icon-only ("Undo last move"). The bar may wrap to a second row rather than overflow.

**Short screens (≤ 620 px tall):** decorative verges hide, the "PLOT" mini-brand hides, cards shrink to 64 px, and story lines clamp to 3 lines.

---

## HUD Element Specifications

| Element | Category | Content | Form | Update | Trigger | Animation |
|---|---|---|---|---|---|---|
| Back (←) | Must | "Back to menu" | Icon Button | Static | — | — |
| Mode title | Must | "Daily #12 · 31 Dec", "Ranked · vs {rival}", "Chapter 3 · Bellwater", "Free play · with cards", "Weekly challenge · week 2" | Text h1 | On load | — | — |
| Rules (?) | On demand | Full rules (variant-aware) | Icon Button → screen | Static | — | — |
| Score | Must | Total points | Large number, `aria-live="polite"` | Each move/undo | — | Number change only |
| Progress | Must | "Building n of 25" / "n/25" | Text | Each move | — | — |
| Deck count | Contextual | "17 cards left" | Text | Each move | Hidden on narrow screens with 🎯/💡 | — |
| Goals (🎯 n/4) | On demand (count always) | Goals met / 4 | Small button → Goals Panel | Each move | Story only | — |
| Hint (💡) | Contextual | "Suggest a spot" | Icon Button | — | Free play and story only | Hinted lot pulses 3× |
| Undo | Must | "↶ Undo" | Small button | Disabled when unavailable | — | — |
| Board tiles | Must | Building icon, label, points badge, ×2 mark | 5×5 buttons | Each move | — | Settle on placement (600 ms) |
| Score previews | Contextual | Signed change per empty lot | Text on tile | On card select | Card selected (or hover/armed when previews are off) | — |
| Placement popup | Contextual | +N / −N / 0 | Floating text, `aria-hidden` | After a move | — | Rise + fade ~1.1 s |
| Explanation line | Contextual | Preview explanation, hint result, story line, card rule, last move | Text / speech line, `aria-live="polite"` | Event-driven | See priority order | Story line fades in (350 ms) |
| Hand | Must | 3 cards: art, name (variant name in free play with cards), `aria-pressed` | Buttons | Each move | Last 2 moves show 2, then 1 card | Selected card lifts |
| Tutorial | Contextual | 3 steps | Overlay + card | — | First non-ranked game, or "Show the tutorial again" | — |

---

## HUD States by Gameplay Context

The template's four contexts map onto Plot as follows: exploration = scanning the board with no card picked; combat = deciding a placement; dialogue = a story line or the tutorial; paused = a dialog open or the app in the background.

| State / Variant | Trigger | What Changes |
|---|---|---|
| **Scanning** (exploration) | No card selected | No previews; explanation line shows the last move or a progress line ("Your little town is taking shape…") |
| **Deciding** (combat) | Card selected | Previews on every empty lot; explanation line shows the card's rule; hover/focus on a lot ghosts the building and explains neighbours |
| **Armed** | Previews off, first tap on a lot | Ring + ghost on that lot; "Tap again to build" |
| **Hinted** | 💡 pressed | Best card selected; hinted lot ring pulses (static under reduced motion); explanation names the spot and value |
| **Story moment** (dialogue) | Goal met, milestone, notable combination | Explanation line becomes the character line for that move; tapping opens Goals |
| **Tutorial** (dialogue) | First non-ranked game | Overlay highlights hand → board → score in 3 steps; Skip always available; never shown in ranked (a one-line tip appears instead) |
| **Paused** | A dialog open, or the app backgrounded | Board inert behind dialogs; nothing runs or times out; the state is saved after every move and resumes exactly |
| **Last building** | Move 24 placed | Explanation adds "One more building to go." |
| **Finishing** | Move 25 placed | Input locked (`busy`); popup plays; after 900 ms (250 ms reduced) → end screen / battle report / chapter ending |
| **Empty hand slots** | Moves 24–25 | Hand shows 2, then 1 card (deck exhausted by design) |
| **Mode: ranked** | Ranked duel | No 💡; no tutorial; title names the rival (labelled computer rival elsewhere) |
| **Mode: story** | Campaign | 🎯 n/4 visible; story lines; 💡 available |
| **Mode: free play with cards** | Loadout equipped | Card names and rules show the variant; previews use variant scoring |
| **Accessibility variants** | Settings | Larger text (bigger reserve, tiles may drop to 56 px); reduced motion; colour-vision cues |

---

## Information Hierarchy

| Element | Tier | Reason | When hidden, the information lives in… |
|---|---|---|---|
| Board + hand | MUST KEEP | The game | — |
| Score | MUST KEEP | Feedback for every decision | — |
| Previews | MUST KEEP (when a card is selected) | The core assist | Two-tap preview, if the player turns previews off |
| Undo | MUST KEEP | Confidence; mis-tap recovery | Ctrl/⌘+Z |
| Progress | SHOULD KEEP | Pacing | Screen-reader text when shortened |
| Explanation line | SHOULD KEEP | Learning *why* | Tile accessible names; tap a built tile |
| 🎯 / 💡 | SHOULD KEEP (mode-specific) | Story context / assist | Goals on intro and ending |
| Deck count | CAN HIDE | Rarely decision-relevant (always 25 placements) | Progress implies it |
| Mode title | CAN HIDE (truncates) | Orientation | Back target, end screen |
| Decorative verge, mini-brand | ALWAYS HIDE on short screens | Decoration | — |

## Visual Budget

- **Maximum simultaneous HUD elements:** 9 (header 3 + score bar 5 + explanation line). The hand and board are the play area, not HUD.
- **Screen share:** HUD chrome (header + score bar + explanation line) stays ≤ 30% of the viewport height on a 390×664 phone. Measured 2026-12-20 (free play, iPhone 13 emulation): header 52 px + score bar 54 px + explanation line 42 px = **22%**; board **56%**; hand **13%**.
- **Drop order when space runs out:** decorative verge → mini-brand → deck count → long progress text → Undo label → second score-bar row. Tiles never drop below 56 px. If they would, the page scrolls instead (only possible at Larger text on ≤ 568 px-tall screens, where the hand may need a small scroll).

---

## Feedback & Notification Systems

| Event | Feedback | Channel |
|---|---|---|
| Card selected | Card lift + border; previews appear | Visual; `aria-pressed` |
| Placement | Tile settle; +N popup; score updates; explanation of changes | Visual; score and line are polite live regions |
| Negative placement | Red −N with sign (▼ / strike-through with assist) | Visual + sign |
| Tap on a lot with no card | "Pick a building from your hand first." + hand nudge | Visual + live text |
| Story event | Speech line with portrait (max 1 per move, queued) | Visual + live text |
| Goal completed | Story line from the character; 🎯 count increments | Visual + live text |
| Hint | Pulsing ring + explanation | Visual + live text |
| Undo | Tile cleared, hand restored, "Last building taken back." | Visual + live text |
| Game finished | Transition to the results screen for that mode | Screen change (h1 focused) |

No toasts on the game screen: everything is said in the explanation line, so feedback stays in one predictable place.

## Platform Adaptation

| Context | Adaptation |
|---|---|
| Phone portrait 320–430 px | As wireframed; narrow-bar rules ≤ 420 px; short-screen rules ≤ 620 px tall |
| Tablet / desktop | Centred column ≤ 520 px; tiles up to 84 px; mouse hover shows ghost + explanation without tapping; keyboard shortcuts shown on cards (1–3) for fine pointers |
| Landscape phone | Same column; short-screen rules apply; page may scroll (acceptable, not primary) |
| Installed PWA | Same; safe-area insets respected by the tab bar elsewhere (not shown in game) |
| Offline | Identical: everything is local |

## Accessibility

- **Targets:** tiles ≥ 56 px, cards ≥ 64 px tall, controls 44 px.
- **Keyboard:** the board is one Tab stop with arrow keys; 1–3 / U shortcuts can be switched off in Settings (WCAG 2.1.4); Ctrl/⌘+Z always undoes; Esc deselects.
- **Screen readers:** every tile is named with position, contents and points (or "empty lot. House here: +4 points"); cards are named with their rule; the score and explanation line are polite live regions; the popup is hidden from assistive tech because its information is in the live line.
- **Colour:** no information is colour-only; colour-vision assist adds ▲▼, underline / strike-through and outlines.
- **Motion:** every animation has a reduced-motion form (see pattern library § Animation Standards).
- **Cognition:** previews and explanations are always available; the hint (casual only); no timers; tutorial re-showable; rules one tap away.
- **Text size:** Large / Larger scale the HUD; tile badges scale ×1.1 / ×1.2.

## Tuning Knobs

| Knob | Where | Current | Effect |
|---|---|---|---|
| Tile size | `--tile` in `styles.css` | `clamp(56px, min((100vw−56px)/5, (100dvh−reserve)/5), 84px)` | Board size vs. fitting the hand |
| Height reserve | `--reserve` | 360 / 385 / 410 px by text size | Space kept for HUD and hand |
| Popup duration | `.popup` animation | ~1.1 s | Feedback persistence |
| Finish delay | `game.ts` | 900 ms (250 ms reduced) | Time to see the last popup |
| Story lines per move | `Session.step` | 1 | Dialogue density |
| Story clamp | `.info .line p` | 3 lines | Short-screen fit |
| Hint pulse | `.tile.hinted` | 1.2 s × 3 | Attention vs. calm |
| Narrow breakpoint | media query | 420 px | When the score bar compacts |

## Acceptance Criteria

- [ ] Placing a building updates score, popup and explanation within one frame of the tap (no perceptible delay on a mid-range phone).
- [ ] Every preview number equals the actual score change after placing there (scripted check on all 25 moves).
- [ ] On a 320×568 screen, in a story chapter with 🎯, 💡 and Undo, the score bar does not overflow horizontally and the hand is fully visible at Standard text.
- [ ] On a 390×664 screen at Larger text, the hand is fully visible with no horizontal scroll.
- [ ] Ranked games show no 💡 button and no tutorial overlay; free play and story show 💡.
- [ ] The board is a single Tab stop; arrow keys move focus; Enter builds; focus is always visible.
- [ ] With single-key shortcuts off, pressing 1 or U does nothing; Ctrl/⌘+Z still undoes.
- [ ] With Reduce motion on, placing a tile triggers no movement (tile `animation-name: none`), and the popup only fades.
- [ ] axe-core reports 0 serious/critical violations on the game screen with a card selected.
- [ ] Undo is disabled at game start and right after an undo; after an undo the hand matches the pre-move hand exactly.
- [ ] Leaving mid-game and returning restores the board, hand, score and (story) said-lines without repeating any line.

## Open Questions

- Should the rival's progress (not score) be visible during a ranked duel, e.g. "Brass Badger finished"? Today it isn't, because computer rivals resolve at the end. Revisit when real asynchronous opponents exist.
- At Larger text on ≤ 568 px-tall phones the hand can need a small scroll. Accept, or add a "compact hand" variant? Flagged for user testing.
- The player journey map is missing; assumed a calm, unhurried session context. Author `design/player-journey.md`.
