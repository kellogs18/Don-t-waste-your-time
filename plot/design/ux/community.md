# UX Spec: Community (profile, friends, visits, records, online status)

> **Status**: Approved (guided) · implemented in `src/ui/screens/community.ts`; visits in `src/social/visit.ts`
> **Author**: user + ux-designer
> **Last Updated**: 2026-12-20
> **Journey phase(s)**: Any; peaks after good results (sharing) and on receiving a link
> **Platform target**: Web PWA, phone portrait first; touch, mouse, keyboard
> **Accessibility**: Comprehensive / WCAG 2.2 AA
> **Patterns**: League Badge, Text Field Dialog, Button (Primary/Secondary/Ghost), Deep Link Intake, Map + List Alternative, Tab Bar
> **Template**: UX Spec

---

## Purpose & Player Need

The player wants to **see themselves as a player (profile), play with friends, and find their records and settings**. Constraint from the briefs: no fake players, no invented numbers. Everything social that needs a server is listed honestly as "Coming with online play", rather than shown as empty or simulated features.

## Player Context on Arrival

- After a good result: wants to share or challenge.
- Looking for settings, rules or past results: task-focused.
- Receiving a `#visit=` link from a friend: lands directly on the read-only Visit screen.

## Navigation Position

Root destination `Tab Bar → Community`. Sub-screens: Results, Gallery, Collection (screens, ← back to Community); Settings and the challenge composer (dialogs); Visit (deep link).

## Entry & Exit Points

| Entry Source | Trigger | Player carries this context |
|---|---|---|
| Tab Bar | Community | Ladder, cards, village |
| `#visit=…` link | App open / hash change | Visit payload (validated) → Visit screen |
| Results / Gallery / Collection | ← | — |

| Exit Destination | Trigger | Notes |
|---|---|---|
| Name dialog | Add a name / Rename | Cleaned, ≤ 24 chars, stored locally |
| Challenge composer | 💌 Challenge a friend | — |
| Village | 🚂 Village visits | Sharing lives there (needs a Station) |
| Results / Gallery / Collection / Rules | Buttons | Screens |
| Settings | ⚙️ Settings | Dialog (accessibility options live here) |

## Layout Specification

### ASCII Wireframe

```
┌────────────────────────────────────────┐
│ Community                               │
│ ┌ Sam ─────────────────── [Rename] ┐    │  Profile
│ │ Hillcrest                         │   │
│ │ League [🥉 Bronze] · Best ever [🥈 Silver]│
│ │ Peak trophies 812 · Duels 14W 9L  │   │
│ │ Cards 7/18                        │   │
│ │ 🏛️ Museum: Season 1: peak 🥈 Silver│   │  (or: build a Museum…)
│ └───────────────────────────────────┘   │
│ ┌ Play with friends ────────────────┐   │
│ │ Send a link: same map and cards…  │   │
│ │ [💌 Challenge a friend] [🚂 Village visits]│
│ ┌ Your records ─────────────────────┐   │
│ │ [📊 Results] [🖼️ Gallery] [🎨 Collection]│
│ │ [? Rules] [⚙️ Settings]           │   │
│ ┌ Coming with online play ──────────┐   │
│ │ This version runs entirely on your device…│
│ │ • Ranked duels against real players …│
├────────────────────────────────────────┤
│ Tab Bar                                 │
└────────────────────────────────────────┘

Visit (from link):
│ ←  VISITING · Hilltop                  │
│ Sam's village                          │
│ [ isometric village, read-only ]       │
│ Best league: 🥇 Gold · 7 cards         │
│ Shared by link, so these details are as sent and can't be verified. │
│ [🏡 My village] [Play]                 │
```

### Component Inventory

| Zone | Component | Pattern | Interactive |
|---|---|---|---|
| Top | First-Visit Card (first visit only) | First-Visit Card | Got it |
| Profile | Name / village, stats grid, Museum list | League Badge; Text Field Dialog | Rename |
| Friends | Challenge composer, Village visits | Buttons | Yes |
| Records | Results, Gallery, Collection, Rules, Settings | Button (Ghost) | Yes |
| Online | Status list of server features | Text | No |
| Visit | Village drawing (decorative), stats, honesty note, actions | Map (no list needed: read-only) | Buttons |

### Information Hierarchy

1. Who I am (profile).
2. Play with others.
3. My stuff (records, settings).
4. What's coming online.

## States & Variants

| State / Variant | Trigger | What Changes |
|---|---|---|
| No name | Default | "Your profile" + "Add a name" |
| No duels | 0 matches | Duels "—" |
| No Museum | — | Hint to build one |
| Museum, no seasons yet | — | "Your season records will hang here." |
| Visit link invalid | Fails validation | Toast "That visit link is damaged or out of date" → Battle |
| Visit with markup in the name | Any | Rendered as plain text (tested) |

## Interaction Map

| Component | Action | Input | Feedback | Outcome |
|---|---|---|---|---|
| Add a name / Rename | Activate | Tap / click / Enter / Space | Text Field Dialog | Saved locally |
| Challenge a friend | Activate | Same | Composer dialog | Link share |
| Village visits | Activate | Same | Screen change | Village |
| Results / Gallery / Collection / Rules | Activate | Same | Screen change | Sub-screen (← returns here) |
| Settings | Activate | Same | Dialog | Preferences apply live |
| Visit: My village / Play | Activate | Same | Screen change | Village / Battle |

## Data Requirements

| Data | Source System | Read / Write | Notes |
|---|---|---|---|
| Display name | settings | Read / Write | Only leaves the device inside links the player sends |
| Ladder stats, seasons | `meta/ranked` | Read | — |
| Cards count, village | `meta/state` | Read | — |
| Visit payload | URL hash | Read (validated, never executed) | Hash cleared after reading |

## Events Fired

No analytics. Writes: display name. Visits write nothing.

## Transitions & Animations

Instant; none.

## Input Method Completeness Checklist

**Touch**
- [x] Buttons ≥ 44 px

**Keyboard**
- [x] Reading-order Tab sequence
- [x] Dialogs trap focus

**Mouse**
- [x] Hover states
- [x] Nothing hover-only

**Gamepad**: not supported.

## Accessibility

- **Stats:** shown as label/value pairs in text.
- **Visit village:** decorative; the key facts are repeated in text.
- **Honesty notes:** the online-features card and visit note use plain language (cognitive accessibility and trust).

## Localization Considerations

- **Online-features list:** long sentences; wrap freely.
- **Stats labels:** short; the grid uses auto-fit columns.

## Acceptance Criteria

- [ ] Community shows no invented players, counts or leaderboards; every server feature is listed under "Coming with online play".
- [ ] A valid visit link shows the village read-only with the sender's details and the "can't be verified" note; an invalid one returns to Battle with a toast.
- [ ] Names and visit text are rendered as text only (markup test).
- [ ] Results, Gallery and Collection return to Community via ←.
- [ ] axe-core: 0 serious/critical violations.

## Open Questions

- When the online release lands, the "Coming with online play" card becomes the entry to friends, communities and leaderboards. That needs its own spec.
