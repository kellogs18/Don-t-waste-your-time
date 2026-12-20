# UX Spec: Village

> **Status**: Approved (guided) · implemented in `src/ui/screens/village.ts`, `src/ui/village-art.ts`; rules in `src/meta/village.ts`
> **Author**: user + ux-designer
> **Last Updated**: 2026-12-20
> **Journey phase(s)**: Between battles (reward spending); long-term progression
> **Platform target**: Web PWA, phone portrait first; touch, mouse, keyboard
> **Accessibility**: Comprehensive / WCAG 2.2 AA
> **Patterns**: Map + List Alternative, Modal Dialog (build / upgrade sheet), Cost Chips / Resource Bar, Locked Item, Text Field Dialog, Toast, Tab Bar
> **Template**: UX Spec

---

## Purpose & Player Need

The player arrives wanting to **turn what they earned into something that lasts, and see it grow**. The village is the spec's "persistent progression" pillar: it never affects battle scoring. It makes play feel cumulative and opens features (crafting, visits, history, museum).

If it's unclear (which lot? why can't I build? what does this do?), progression feels like a chore. The screen must make every build decision obvious: what it costs, what it gives after each game, and what's still needed.

## Player Context on Arrival

- Usually right after a game, with fresh resources ("I can afford something?"). Calm and exploratory.
- Sometimes from a story chapter, when a district just opened.
- First visit: may not know what the village is for. The screen copy says it plainly: pays out after every finished game, no timers, never changes battle scores.

## Navigation Position

Root destination: `Tab Bar → Village`. Also reached from Community → "🚂 Village visits", and from a district sheet → "🗺️ To the story" (exit).

## Entry & Exit Points

| Entry Source | Trigger | Player carries this context |
|---|---|---|
| Tab Bar | Village | Wallet, progress |
| Community | Village visits | — |
| Visit screen | "🏡 My village" | — |

| Exit Destination | Trigger | Notes |
|---|---|---|
| Build / upgrade sheet (modal) | Tap a lot (map or list) | — |
| Story valley | Locked-district sheet → "To the story" | — |
| Share sheet / visit-link dialog | "🚂 Share a visit link" (needs Railway Station) | Web Share, clipboard, or dialog fallback |
| Rename dialog | ✎ | — |
| Other destinations | Tab Bar | — |

## Layout Specification

### ASCII Wireframe

```
┌────────────────────────────────────────┐
│ Hillcrest ✎                             │  village name + rename
│ (🪙 82) (🪵 23) (🪨 16) (💛 1)            │  Resource Bar
├────────────────────────────────────────┤
│          ◆ isometric map ◆              │  Map (decorative; lot hotspots)
│      🏛  🏠  🏠  🌾                      │
│   ◇  ◇  ◇  ◇   🔒 districts             │
├────────────────────────────────────────┤
│ After every finished game: 🪙 12 🪵 1 💛 1 │  harvest summary
│ No timers: your village pays out…       │
│ Village Centre                          │
│ [■ Town Hall ★] [■ House ★]             │  Lot list (the accessible equivalent)
│ [■ House ★]     [■ Farm ★]              │
│ [+ Build]       [+ Build] …             │
│ Riverside 🔒                             │
│ Opened after Millhaven…                 │
│ [Locked] [Locked] …                     │
│ (Market Row, Station Quarter …)         │
│ [🚂 Share a visit link] or a hint to build a Station │
├────────────────────────────────────────┤
│ Tab Bar                                 │
└────────────────────────────────────────┘

Build sheet (modal, bottom sheet on phones):
┌ Build in Village Centre ──────────── ✕ ┐
│ ■ Park                     [Build]      │
│   A green where neighbours meet…        │
│   🪙 70 🪵 20                            │
│ ■ Market (dashed)                       │
│   Needs: Town Hall level 2              │
│ …                                       │
└─────────────────────────────────────────┘
```

### Layout Zones

1. Top: name and Resource Bar.
2. Map.
3. Harvest summary and the no-timers statement.
4. Districts with their lot lists.
5. Visit sharing.
6. Tab Bar.

### Component Inventory

| Zone | Component | Pattern | Interactive |
|---|---|---|---|
| Top | Village name (h1) + ✎ | Icon Button → Text Field Dialog | Yes |
| Top | Resource Bar | Cost Chips / Resource Bar | No |
| Map | Isometric SVG, 20 lots, buildings by type and level, locks, lantern glow if Festival Square | Map + List Alternative (`aria-hidden`; polygon hotspots) | Pointer only |
| Summary | Harvest per finished game | Cost Chips | No |
| Districts | Heading, blurb, lot buttons ("Town Hall ★★", "+ Build", "Locked") with screen-reader context | Map + List Alternative; Locked Item | Yes |
| Sheet | Building rows: swatch, name, purpose, cost, reasons or Build | Modal Dialog | Yes |
| Sheet | Built lot: purpose, level n of max, harvest now / next, upgrade cost, Upgrade or reasons | Modal Dialog | Yes |
| Footer | Share a visit link / Station hint | Button (Secondary) | Yes |

### Information Hierarchy

1. What I have (resources, buildings).
2. What I can do next (open lots, affordable builds).
3. What it gives (harvest per game).
4. What's locked and why.
5. Sharing.

## States & Variants

| State / Variant | Trigger | What Changes |
|---|---|---|
| Starting village | New profile | Town Hall, 2 Houses, Farm; 4 empty lots in the Centre; 3 locked districts |
| Can't afford anything | Low wallet | Build sheet rows show costs + "Not enough resources"; nothing hidden |
| Requirement unmet | TH level, games, chapter, league | Row lists each missing requirement in words |
| District locked | Chapter not finished | Dashed lots "Locked"; tapping explains and offers "To the story" |
| District opened | Chapter finished | Lots become "+ Build"; map ground changes from grey |
| Max level | Building at max | Sheet: "Fully upgraded." |
| Upgrade capped by Town Hall | Building level = TH level | "Needs Town Hall level n" |
| Railway Station built | — | "🚂 Share a visit link" appears |
| Festival Square built | — | Lantern glow on the map |
| Share fallback | No Web Share, no clipboard | Dialog with a selectable link field |

## Interaction Map

| Component | Action | Input | Feedback | Outcome |
|---|---|---|---|---|
| Map lot | Tap / click | Pointer | Opens sheet | Build / upgrade / locked sheet |
| Lot button | Activate | Tap / click / Enter / Space | Opens sheet | Same as the map (keyboard and screen-reader path) |
| Build | Activate | Same | Sheet closes; toast "{Building} built"; map and list update | Wallet spent; lot filled |
| Upgrade | Activate | Same | Toast "{Building} upgraded" | Level +1 |
| To the story | Activate | Same | Screen change | Valley |
| ✎ Rename | Activate | Same | Text Field Dialog | Name saved (cleaned, ≤ 30 chars) |
| Share a visit link | Activate | Same | System share / "Visit link copied" toast / link dialog | — |

## Data Requirements

| Data | Source System | Read / Write | Notes |
|---|---|---|---|
| Village (lots, levels, name) | `meta/village` via `meta/state` | Read / Write | Sanitized on load |
| Wallet | `meta/state` | Read / Write | Spend only through `build` / `upgrade` (pure, validated) |
| Progress (games, chapters, peak league) | records, campaign, ranked | Read | Requirement checks |
| Harvest | `harvest(village)` | Computed | Applied after every finished game, not here |
| Visit payload | `social/visit` | Generated | Contains layout, name, peak league, card count, optional display name |

## Events Fired

No analytics. Persistent writes: build, upgrade, rename. All spend validated by the same pure functions the tests cover (pacing, requirements, limits).

## Transitions & Animations

The sheet opens and closes instantly (Modal Dialog). No map animation except the Festival lantern glow (static under reduced motion). Changes after building appear immediately.

## Input Method Completeness Checklist

**Touch**
- [x] Lot list buttons ≥ 48 px
- [~] Map polygons 73×37: a convenience shortcut, list is the full-size alternative (documented exception)

**Mouse**
- [x] Polygon hover brightens
- [x] Lots reachable through the list

**Keyboard**
- [x] Every lot reachable as a button
- [x] Sheet traps focus; Esc closes
- [x] Rename form submits on Enter

**Gamepad**: not supported.

## Accessibility

- **Map:** decorative (`aria-hidden`); all information and actions are in the district lists.
- **Lot buttons:** visible text first ("House ★★"), then screen-reader context (", level 2, Village Centre"). This fixed a voice-control label mismatch on 16 buttons in the audit.
- **Locked rows:** dashed borders and full-contrast muted text, no opacity fading. Reasons are always in words.
- **Costs:** icon and number, with full-name labels.

## Localization Considerations

- **Building names and purposes:** in `BUILDINGS_V.does`; the longest purpose is the Workshop's (~110 chars), which wraps freely.
- **Requirement text:** built from fragments ("Town Hall level 2", "finish the story chapter “Millhaven”"); move to ICU messages. **HIGH PRIORITY**.
- **Lot buttons (2 per row at 320 px):** "Railway Station ★★★" is the longest label; German "Bahnhof" is shorter, but "Festplatz" variants may wrap. Allow two lines.

## Acceptance Criteria

- [ ] The village renders in under 150 ms with all 20 lots built (SVG built once per render).
- [ ] Every lot can be opened from both the map (pointer) and the list (keyboard and screen reader), giving identical sheets.
- [ ] A build the player can't afford or isn't allowed shows every unmet requirement in words; Build appears only when the action will succeed.
- [ ] After building, the wallet decreases by exactly the displayed cost, and the "After every finished game" summary updates.
- [ ] A locked district explains which chapter opens it and links to the story.
- [ ] The visit link is shareable without clipboard support (dialog fallback).
- [ ] axe-core: 0 serious/critical violations on the village and the build sheet (light and Night).

## Open Questions

- ~~First-visit explainer card?~~ **Resolved:** First-Visit Card on first visit.
- Should players choose *which* lot a building goes on visually by dragging? No: drag fails the motor rules; tap-to-sheet stays.
- At about 220 simulated games the village is maxed; consider later districts or cosmetic projects (economy decision, not UX).
