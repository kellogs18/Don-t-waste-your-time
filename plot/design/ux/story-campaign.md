# UX Spec: Story campaign (valley → chapter intro → game → chapter ending → notebook → finale)

> **Status**: Approved (guided) · implemented in `src/ui/screens/campaign.ts`, `src/ui/story-ui.ts`; engine in `src/story/`
> **Author**: user + ux-designer (narrative-director perspective consulted)
> **Last Updated**: 2026-12-20
> **Journey phase(s)**: Early–mid game (chapters 1–3 alongside the first duels), long tail (chapters 4–7, finale)
> **Platform target**: Web PWA, phone portrait first; touch, mouse, keyboard
> **Accessibility**: Comprehensive / WCAG 2.2 AA
> **Patterns**: Map + List Alternative, Goals Panel, Story Line, Earned List, Static Board, Text Link Button, Confirmation Dialog, Tab Bar, plus the HUD (`hud.md`)
> **Template**: UX Spec (flow)

---

## Purpose & Player Need

The player wants **a reason to build beyond points**: towns with people in them, goals that ask for different shapes of town, and a mystery that pays off. The flow must:
- **Before a chapter:** set up the town and its people quickly, with letter, background, character and goals, then get out of the way.
- **During play:** speak rarely and usefully (at most one line per placement), and keep goals one tap away.
- **After play:** tell the player what their town became, truthfully (every ending fact comes from the board), and reward finishing whatever the score.

Narrative-director view: the letters and endings carry the story; in-game lines must stay short and reactive. A line that doesn't respond to something the player did is noise.

## Player Context on Arrival

- **Valley:** browsing, curious about what's next; may return after a break and need orientation ("where was I?").
- **Intro:** settling in to read; patient for about 30 seconds of text.
- **Game:** focused on the board; story is secondary.
- **Ending:** reflective; wants recognition and the next hook (fragment, P.S.).
- **Finale:** emotional payoff; the screen should be calm and unhurried.

## Navigation Position

`Tab Bar → Story (Valley map) → Chapter intro → Game (campaign) → Chapter ending → (Next chapter intro | Replay | Valley | Notebook)`. The Notebook is reachable from the 📓 header button on every story screen; the Finale from the Valley once all 7 chapters are finished.

## Entry & Exit Points

| Entry Source | Trigger | Player carries this context |
|---|---|---|
| Tab Bar | Story | Campaign progress |
| Valley | Station on the map / chapter card button | Chapter id |
| Chapter ending | Next: {town} / Replay | — |
| Village (locked district) | To the story | — |

| Exit Destination | Trigger | Notes |
|---|---|---|
| Game (campaign) | Build {town} / Continue / Start over | Start over or another chapter mid-game → Confirmation Dialog |
| Chapter ending | 25th placement | Progress, fragment, friendships, rewards recorded once |
| End screen (score details) | "score details" link | ← returns to the chapter ending |
| Notebook | 📓 | — |
| Finale | "🏮 To the Festival of Lights" | Marks the finale seen |
| Battle / others | Tab Bar (Valley only) / ← | — |

## Layout Specification

### ASCII Wireframe: Valley

```
┌────────────────────────────────────────┐
│ ←    THE VALLEY                      📓 │
│      Valley map                         │
│ The Valley That Forgot Its Name         │
│ Every little town has a story           │
│ ┌─── SVG valley map: 7 stations ──────┐ │  decorative + labelled station buttons
│ └──────────────────────────────────────┘ │
│ Fragments found: 2 of 7…                │
│ [🏮 To the Festival of Lights]  (when unlocked)
│ ① (Clara) Chapter 1 · Restored          │  Chapter list (accessible equivalent)
│    Willowbrook: The Shop with the Bell  │
│    Garden town · best 96 pts · 2×  [Revisit]
│ ② (Amélie) Chapter 2 · New      [Begin] │  next chapter emphasised
│ ③ ? Chapter 3 · Locked (dashed)         │
├────────────────────────────────────────┤
│ Tab Bar                                 │
└────────────────────────────────────────┘
```

### ASCII Wireframe: Chapter intro

```
┌────────────────────────────────────────┐
│ ←    THE VALLEY                      📓 │
│      Chapter 2                          │
│ Millhaven: Grandmother's Fields         │
│ ┌ letter (serif, paper) ──────────────┐ │
│ │ Dear friend, … Elias                │ │
│ └─────────────────────────────────────┘ │
│ background paragraph (muted)            │
│ ┌ (Amélie) Amélie Roux ♥♥♡♡ greeting ┐  │
│ (Amélie) "You came! Good. I have a plan…" │  intro lines
│ Main mission ○ … / Side goals / Request │  Goals list (read-only)
│ Story goals are optional and never…     │
│ [ Build Millhaven ]                     │
└────────────────────────────────────────┘
```

### ASCII Wireframe: Chapter ending

```
┌────────────────────────────────────────┐
│ ←    THE VALLEY                      📓 │
│      Millhaven                          │
│ Chapter 2 · Grandmother's Fields        │
│         ( Farming town )                │  identity badge
│ ✨ The mill wheel is turning…           │  restored / recovering
│ (Amélie) "Fields from here to…"         │  reaction to identity
│ [ static board with points ]            │
│ 88 pts  score details                   │
│ What you built: • 3 Farms share row 2…  │  true board facts
│ Goals ✓/○ …                             │
│ 💛 request thanks (if met)              │
│ Earned …                                │
│ (Amélie) Amélie Roux: Friend ♥♥♡♡        │  friendship changes
│ ┌ New fragment found: A letter… ┐       │
│ P.S. …  — E.                            │
│ [ Next: Bellwater ]                     │
│ [🔁 Replay] [🗺️ Valley map] [📓 Notebook] │
└────────────────────────────────────────┘
```

### Layout Zones and Component Inventory

| Screen | Component | Pattern | Interactive |
|---|---|---|---|
| Valley | Title, tagline, SVG map with station buttons (labelled "Chapter n: Town"; locked disabled) | Map + List Alternative | Yes |
| Valley | Mystery status / valley name | Text | No |
| Valley | Festival button (when unlocked) | Button (Primary, big) | Yes |
| Valley | Chapter cards (portrait, status, title, identity / best / plays, Begin / Revisit) | Card list; Locked Item | Yes |
| Intro | Letter, background, character card (hearts = friendship), intro lines, goals list, Begin / Continue / Start over | Story Line style; Goals Panel (read-only) | Yes |
| Game | HUD + 🎯 Goals + 💡 Hint + Story Line | `hud.md` | Yes |
| Ending | Identity badge, outcome, reaction, Static Board, score link, facts, goals, request, Earned, friendship changes, fragment card, P.S., actions | Static Board, Earned List, Text Link Button | Yes |
| Notebook | Fragments (found / "Not yet found" + where), People (portrait, role, hearts, bio, hopes, favourites, greeting) | Locked Item | No |
| Finale | Festival map (train arrives; parked under reduced motion), story text, cast portraits, "Lanthorn Vale", restored note, farewells | Static display | Buttons only |

### Information Hierarchy

- **Valley:** next chapter → progress per town → mystery progress.
- **Intro:** who and where → what to build (goals) → start.
- **Ending:** what the town became → whether it's restored → the board and facts → goals → rewards and relationships → the mystery hook → next step.

## States & Variants

| State / Variant | Trigger | What Changes |
|---|---|---|
| Fresh campaign | No chapters | Only Willowbrook open; "Fragments found: 0 of 7" |
| Chapter in progress | Saved campaign game | Intro offers Continue + Start over |
| Different chapter in progress | Saved game for another town | Starting asks for confirmation (resets the other) |
| Restored / Recovering | Main mission met / not met | Outcome copy; ✨ on restored; status on the valley card |
| Replay | Chapter done before | Goals lead; letter and introductions folded into a disclosure; intro lines use friendship-level variants; ending shows "Fragment" (not "New") |
| All 7 finished | — | Festival button on the valley; Story Line from the last chapter leads there |
| Name revealed | Timetable fragment found | Valley shows "Its name is Lanthorn Vale." |
| Small screen | ≤ 620 px tall | Story lines clamp to 3 lines (tap for full text) |
| Reduced motion | Setting | Station pulse, glow and train animation off |

## Interaction Map

| Component | Action | Input | Feedback | Outcome |
|---|---|---|---|---|
| Station / chapter card button | Activate | Tap / click / Enter / Space | Screen change | Intro |
| Build {town} / Continue | Activate | Same | Screen change | Game |
| Start over (this chapter in progress) / Build another chapter while one is in progress | Activate | Same | Confirmation Dialog stating what is cleared | New game for this chapter |
| 🎯 Goals | Activate | Same | Goals Panel with log | — |
| Story line | Tap | Pointer | Opens Goals Panel | — |
| score details | Activate | Same | Screen change | End screen; ← back to the ending |
| Next / Replay / Valley / Notebook | Activate | Same | Screen change | — |
| 📓 | Activate | Same | Screen change | Notebook |
| To the Festival | Activate | Same | Screen change | Finale (marks seen) |

## Data Requirements

| Data | Source System | Read / Write | Notes |
|---|---|---|---|
| Chapters, characters, fragments, finale text | `story/content` | Read | Authored data; generated docs in `CHAPTERS.md` |
| Campaign progress | `story/progress` | Read / Write (on finish) | Validated on load |
| Goals progress, ending | `story/engine` | Computed | Ending facts are measured from the board |
| Friendship levels | Objectives met (never score) | Computed | — |
| Rewards, unlocked cards and districts | `meta/state` | Write (on finish) | Once per chapter |

## Events Fired

No analytics. Persistent writes on chapter finish: progress record, fragment, friendship (derived), rewards, card unlocks; finale seen.

## Transitions & Animations

- **Screens:** instant.
- **Story line:** fades in (350 ms).
- **Valley:** the next station pulses, restored towns glow.
- **Finale:** the train runs along the line once (9 s).
- **Reduced motion:** all removed; the train is drawn parked.

## Input Method Completeness Checklist

**Touch**
- [x] Station buttons 44 px
- [x] Chapter cards' buttons 44 px

**Keyboard**
- [x] Stations and cards reachable
- [x] Goals Panel traps focus
- [x] The line itself isn't a Tab stop; Goals is reachable via 🎯

**Mouse**
- [x] Hover states
- [x] Nothing hover-only

**Gamepad**: not supported.

## Accessibility

- **SVG:** decorative maps and portraits are `aria-hidden`; every map function has a button or text equivalent (chapter list, valley name text).
- **Letters:** serif text on paper (#3D3A33 on #FFFBEF, about 10:1).
- **Reading:** long text is never time-limited; the dialogue log keeps every line.
- **Truthful endings:** facts come from board measurements, so screen-reader users get the same information as the board shows.

## Localization Considerations

- **Volume:** the largest text volume in the game is letters, endings and the finale, all authored as data (`story/content`), so they translate as files. Expect +30–40% length; nothing is layout-locked except the valley name display (letter-spaced serif).
- **Character dialogue:** contains wordplay (Lanthorn/lantern). Translators need the STORY_BIBLE note on the name reveal. **HIGH PRIORITY**.
- **Templated facts:** "3 Farms share row 2…" need plural rules.

## Acceptance Criteria

- [ ] From the valley, the next playable chapter is reachable in one tap and is visually emphasised; locked chapters say they're further down the line.
- [ ] In a chapter game, no more than one story line appears per placement, and none repeats after leaving and resuming.
- [ ] Every fact on the ending is true for the final board (unit-tested facts), and the restored outcome appears only if the main mission is met on the final board.
- [ ] Finishing a chapter at any score unlocks the next chapter and its fragment.
- [ ] "score details" opens the end screen, and its back button returns to the chapter ending.
- [ ] With reduced motion on, the finale shows the train parked and no animations run.
- [ ] axe-core: 0 serious/critical violations on valley and intro (light and Night).

## Open Questions

- ~~The chapter intro can be long on phones; add a "skip to goals" on replays?~~ **Resolved:** on chapters played before, the goals come first and the letter, background, character card and lines fold into "Read the letter and introductions again" (native `<details>`).
- Should story lines also be available as a full transcript after the chapter (in the Notebook)?
- Player journey map missing (shared open question).
