# UX Spec: Battle (home) and first run

> **Status**: Approved (guided) · implemented in `src/ui/screens/home.ts`
> **Author**: user + ux-designer
> **Last Updated**: 2026-12-20
> **Journey phase(s)**: First session (onboarding) · every return session (daily habit, ranked loop)
> **Platform target**: Web PWA, phone portrait first; touch, mouse, keyboard
> **Accessibility**: Comprehensive / WCAG 2.2 AA (`design/accessibility-requirements.md`)
> **Template**: UX Spec

---

## Purpose & Player Need

The player arrives at Battle wanting to **start a game quickly, and know which one is worth starting today**. It is the default destination and the home of the core loop. It answers three questions in order:
1. **Is there something waiting for me?** A duel in progress, today's daily, a shared challenge.
2. **Where do I stand?** League, trophies, streak.
3. **What else can I play?** Weekly, free play, a friend challenge.

If this screen fails, players either bounce (nothing obvious to do) or start the wrong thing. The worst case, found in the audit, was a brand-new player's first game being a ranked duel with trophies at stake, played under the tutorial. The first-run treatment below exists to prevent that.

## Player Context on Arrival

- **First launch:** curious and with no context. They don't know the rules, the modes or what trophies mean. Arrives voluntarily from a shared link or an install.
- **Returning (habit):** calm, short session, often one-handed; wants the daily or "one more duel".
- **After a game:** arrives from an end screen or battle report via Done / ←, mid-session and possibly wanting to go again. The top of the screen must make "again" one tap.

## Navigation Position

`Battle` is a root destination (Tab Bar, first tab) and the app's start screen: `App → Battle`. It is also reached from every back arrow of the game, ranked lobby, battle report and end screens, and from invalid deep links.

## Entry & Exit Points

| Entry Source | Trigger | Player carries this context |
|---|---|---|
| App start / PWA launch | Open | Saved games, results, ladder state |
| Tab Bar | Tap "Battle" | — |
| Game / end / report / lobby | ← or "Done" | Just finished or paused a game |
| Bad `#visit=` / `#challenge=` link | Validation fails | Error toast or dialog |
| Reset all data | Settings | Fresh profile (first-run state) |

| Exit Destination | Trigger | Notes |
|---|---|---|
| Game (practice) | "🌱 Start a practice town" (first run) | Resets `tutorialSeen` so the tutorial runs |
| Ranked lobby | "⚔️ Find a rival" | First run: Two-Path Choice first |
| Game (ranked) | "Continue duel · building n" | Resumes the pending duel |
| Battle report | "📜 Last battle report" | Read-only |
| Game (daily official / practice) | "Build today's town" / "Practice this map" | Official daily is once per UTC day |
| End screen | "See today's city" | After the daily is done |
| Game (weekly) | "Play this week's map" | Base rules |
| Game (shared challenge) | "Continue · building n" | Only when a challenge is in progress |
| Game (free play) | "New city" / "Continue" | Uses the equipped card loadout |
| Cards, Challenge a friend | Buttons | — |
| Other destinations | Tab Bar | — |

## Layout Specification

### ASCII Wireframe

```
┌────────────────────────────────────────┐
│ 🏠🌳🏪 Plot                              │  Top: brand row
│ (🪙 127) (🪵 36) (🪨 12) (💛 4)           │       Resource Bar
├────────────────────────────────────────┤
│ ┌─ Learn to build ──────────── FIRST RUN│  only until 1 finished game
│ │ Start with a practice town…          ││
│ │ [ 🌱 Start a practice town        ]  ││  Primary (big)
│ └──────────────────────────────────────┘│
│ ┌─ Ranked duel ─────────── [🥉 Bronze] ┐│
│ │ Season 1 · 23 days left              ││
│ │ 🏆 512 · 14W 9L                      ││
│ │ [▓▓▓▓▓▓░░░░░░] 238 to Silver         ││  League Meter
│ │ Same map and cards… computer rivals  ││
│ │ [ ⚔️ Find a rival                 ]  ││  Primary (Secondary on first run)
│ │ [ 📜 Last battle report ]            ││
│ └──────────────────────────────────────┘│
│ ┌─ Daily challenge #12 ──── 🔥 4 · ❄️ 1 ┐│
│ │ Thursday, 31 December                ││
│ │ Everyone gets the same 27 cards…     ││
│ │ [ Build today's town ]               ││
│ │ A new little world awaits in 05:12:44││
│ └──────────────────────────────────────┘│
│ ┌─ Weekly challenge ────────── ✓ Done ┐│
│ ┌─ Shared challenge (only if active) ┐ │
│ ┌─ Free play: [New city] [🃏 Cards] [💌]┐│
├────────────────────────────────────────┤
│ ⚔️Battle  🏡Village  🗺️Story  🃏Cards  💛  │  Tab Bar (fixed)
└────────────────────────────────────────┘
```

### Layout Zones

1. **Top:** brand row and Resource Bar.
2. **Primary panel:** Learn to build (first run), otherwise Ranked duel.
3. **Habit panels:** Daily, Weekly.
4. **Optional panel:** Shared challenge, only while one is in progress.
5. **Casual panel:** Free play.
6. **Tab Bar.**

### Component Inventory

| Zone | Component | Pattern | Interactive |
|---|---|---|---|
| Top | Brand mark (decorative art + h1 "Plot") | — | No |
| Top | Resource Bar | Cost Chips / Resource Bar | No |
| Primary | Learn to build panel | Button (Primary, big) | Yes |
| Primary | League badge, trophies, W/L/D | League Badge + Meter | No |
| Primary | Find a rival / Continue duel / Back to your rival | Button (Primary or Secondary) → Two-Path Choice on first run | Yes |
| Primary | Last battle report | Button (Ghost, small) | Yes |
| Habit | Daily: streak chip, date, status copy, action(s), countdown | Buttons; live countdown text | Yes |
| Habit | Weekly: week, days left, ✓ Done chip, action | Button (Secondary) | Yes |
| Casual | Free play: loadout summary, New city / Continue, Cards, Challenge a friend | Buttons | Yes |
| Nav | Tab Bar | Tab Bar | Yes |

### Information Hierarchy

1. The one next thing to do (the first panel's primary button).
2. Ranked standing (league, trophies, progress).
3. Today's daily status and streak.
4. Weekly status.
5. Free play and social entry points.
6. Resources (always visible but small).

## States & Variants

| State / Variant | Trigger | What Changes |
|---|---|---|
| **First run** | 0 finished games | "Learn to build" panel first; Find a rival is Secondary and opens "Play a practice town first?" (Practice first / I know the rules); Build today's town opens "Practice before your daily?" |
| Practice in progress | First-run practice saved | Learn panel button becomes "Continue practice · building n" |
| Default | ≥ 1 finished game | No Learn panel; Find a rival is Primary and opens the lobby directly |
| Duel in progress | Pending match + saved game | "Continue duel · building n of 25" replaces Find a rival |
| Rival chosen, not started | Pending match, no moves | "Back to your rival" |
| No battle history | 0 duels | No "Last battle report" button |
| Daily done | Official result today | "See today's city" + "Practice this map"; shows city name and score |
| Daily in progress | Saved official game | "Continue · building n of 25" |
| Missed day with freeze | Streak at risk | Muted note: a freeze token will cover it |
| Weekly done | Weekly claim exists | ✓ Done chip; button "Play again" |
| Shared challenge active | Challenge save exists | Extra panel with Continue |
| Free play with cards | Loadout equipped | Copy lists the equipped variants |
| New UTC day while open | Midnight UTC | Screen re-renders (new daily number, countdown) |
| New season | First open in a new season | Season reward granted once (shown on the next Earned list); trophies soft-reset |
| Text size Larger | Setting | Panels reflow; no horizontal scroll |

## Interaction Map

Input methods: touch, mouse, keyboard (no gamepad).

| Component | Action | Input | Feedback | Outcome |
|---|---|---|---|---|
| Start a practice town | Activate | Tap / click / Enter / Space | Screen change | Free-play game with tutorial |
| Find a rival (first run) | Activate | Same | Two-Path Choice dialog | Practice first → practice game; "I know the rules" → lobby |
| Find a rival / Back to your rival | Activate | Same | Screen change | Ranked lobby (creates or reuses the pending match) |
| Continue duel | Activate | Same | Screen change | Game (ranked), resumed |
| Last battle report | Activate | Same | Screen change | Battle report (no rewards shown) |
| Build today's town | Activate | Same | Screen change (first run: Two-Path Choice first) | Official daily (or resume) |
| See today's city / Practice this map | Activate | Same | Screen change | End screen / practice game |
| Weekly button | Activate | Same | Screen change | Weekly game |
| New city / Continue | Activate | Same | Screen change | Free play |
| Cards / Challenge a friend | Activate | Same | Screen change / dialog | Cards / challenge composer |
| Tab Bar items | Activate | Same | Active tab state | Destination |

## Data Requirements

| Data | Source System | Read / Write | Notes |
|---|---|---|---|
| Wallet | `meta/state` | Read | — |
| Ladder (trophies, league, season, W/L/D, pending, history) | `meta/ranked` via `getRanked` | Read (season sync writes) | `syncSeason` on render may grant a season reward once |
| Finished-games count | `storage/persist` records | Read | Drives first run |
| Daily result / saves / streak | `storage/persist` | Read | — |
| Weekly claim, week number | `meta/state`, `meta/weekly` | Read | — |
| Loadout | `meta/cards` | Read | — |
| Countdown | Clock | Read (1 s tick) | Only the text node updates |
| Settings (`tutorialSeen`) | `storage/persist` | Write | Start practice resets it |

## Events Fired

Plot has **no analytics** (privacy rule), so no analytics events are fired. State changes:

| Player Action | State change | Persistent? |
|---|---|---|
| Start practice | `tutorialSeen = false`; new free-play save | Yes |
| Find a rival | Creates the pending match if none | Yes (prevents rerolling) |
| Build today's town | Creates the official daily save | Yes |
| First render in a new season | Soft reset + season claim | Yes |

## Transitions & Animations

Screen enter and exit are instant (Screen Replace); focus goes to the h1. Card lift, button press and countdown changes involve no movement beyond the press depth, all removed under reduced motion. No looping animation on this screen.

## Input Method Completeness Checklist

**Touch**
- [x] All targets ≥ 44 px (audited)
- [x] No gestures beyond a tap
- [x] Fixed Tab Bar doesn't cover content (bottom padding)

**Mouse**
- [x] Hover states on buttons
- [x] No hover-only information

**Keyboard**
- [x] Every control reachable by Tab in visual order (audited: rival → report → daily → weekly → free play → tabs)
- [x] Visible focus on every control
- [x] Two-Path Choice traps focus and closes with Esc
- [ ] No "skip to tabs" link; acceptable at the current length (≈ 12 stops). Revisit if panels grow (Open Questions)

**Gamepad**: not supported (web, touch-first).

## Accessibility

- Contrast: all text tokens ≥ 4.5:1 (audited, 0 axe violations in light and Night themes).
- The streak chip uses `aria-label`s ("4 day streak", "1 of 2 freeze tokens"); emoji are not the only content.
- The League Meter is a `progressbar` with a label and a text equivalent.
- The countdown updates text every second without `aria-live`, deliberately, to avoid chatter.
- First-run Two-Path Choice reduces anxiety (cognitive) and protects trophies.

## Localization Considerations

- **Longest strings:** "You and your rival get the same map and cards, base rules only. Offline rivals are computer players." (≈ 100 chars) and the Daily description; both wrap freely.
- **Layout-critical:**
  - Primary button labels (one line at 320 px): keep ≤ 28 characters in English, or allow two lines (CSS permits).
  - Panel heads with a chip ("Daily challenge #12" + streak chip): at +40% German expansion the chip wraps under the title. Acceptable, verify. **HIGH PRIORITY**.
- **Locale formatting:** the date uses `toLocaleDateString(undefined…)` (locale-aware); the countdown is HH:MM:SS; numbers are plain integers.

## Acceptance Criteria

- [ ] Battle renders within 100 ms of app start on a mid-range phone with 200 saved cities (local data only).
- [ ] With 0 finished games, "Learn to build" is the first panel, and "Find a rival" opens "Play a practice town first?" with both options working.
- [ ] After one finished game of any mode, the Learn panel is gone and Find a rival opens the lobby directly.
- [ ] A pending duel always shows "Continue duel" or "Back to your rival"; it never creates a second match (no rerolling).
- [ ] With today's official daily done, the panel shows the city name and score and offers only "See today's city" and "Practice this map".
- [ ] At midnight UTC the daily number and countdown update without a reload.
- [ ] Keyboard: every control is reachable in visual order with visible focus; axe reports 0 serious/critical violations.
- [ ] At 320 px wide and Larger text, there's no horizontal scroll.

## Open Questions

- Add a "skip to destinations" link if the panel count grows beyond 6?
- ~~Should the daily also get a Two-Path Choice for brand-new players?~~ **Resolved:** yes. With 0 finished games, "Build today's town" opens "Practice before your daily?" (Practice first / Play today's official town).
- No player journey map: first-session emotional assumptions are inferred. Author `design/player-journey.md`.
