# UX Spec: Cards

> **Status**: Approved (guided) · implemented in `src/ui/screens/cards.ts`; rules in `src/engine/variants.ts`, `src/meta/cards.ts`
> **Author**: user + ux-designer
> **Last Updated**: 2026-12-20
> **Journey phase(s)**: Mid-game collection (after the first story chapters / leagues); casual experimentation
> **Platform target**: Web PWA, phone portrait first; touch, mouse, keyboard
> **Accessibility**: Comprehensive / WCAG 2.2 AA
> **Patterns**: Locked Item, Button (Secondary/Ghost), Confirmation Dialog (craft), Cost Chips / Resource Bar, Toast, Tab Bar
> **Template**: UX Spec

---

## Purpose & Player Need

The player arrives wanting to **see what they've collected and try new rules in free play**. The screen also has to make one fairness rule unmistakable: **variants only change free play.** Ranked, daily, weekly, friend challenges and the story always use the six base cards. If players misread this, cards look like pay-to-win, which breaks the 2.0 spec's competitive promise.

## Player Context on Arrival

- After a "New card: Cottage" row in an Earned list (curious, rewarded).
- From Battle → Free play → 🃏 Cards (wants to change rules for a casual game).
- Browsing collection progress (completionist).

## Navigation Position

Root destination `Tab Bar → Cards`. Also from Battle (Free play panel) and the Earned list's "see cards" link. Exits to Collection (cosmetics).

## Entry & Exit Points

| Entry Source | Trigger | Player carries this context |
|---|---|---|
| Tab Bar | Cards | Collection, loadout |
| Battle (Free play) | 🃏 Cards | Intent to change free-play rules |
| Earned list | see cards | A just-unlocked card |

| Exit Destination | Trigger | Notes |
|---|---|---|
| Collection (cosmetics) | "🎨 Themes, skins and decorations" | — |
| Craft confirmation | Craft (Workshop built) | Spends timber and stone |
| Other destinations | Tab Bar | Loadout is saved immediately |

## Layout Specification

### ASCII Wireframe

```
┌────────────────────────────────────────┐
│ Cards                                   │
│ (🪙 82) (🪵 23) (🪨 16) (💛 1)            │
├────────────────────────────────────────┤
│ 3 of 18 variants collected.             │
│ • Ranked, daily, weekly, friend and     │  fairness rules (always visible)
│   story games use the six base cards.   │
│ • Variants change one building in free  │
│   play. One per building type.          │
│ • Build a Workshop to craft locked ones.│
│ House                                   │
│ ┌──────────┐ ┌──────────┐               │  2 columns (4 on ≥ 560 px)
│ │🏠 House  │ │🏠 Cottage │               │
│ │BASE·ALL  │ │VARIANT·  │               │
│ │1 pt, +2… │ │FREE PLAY │               │
│ │✓ In use  │ │1 pt, +2… │               │
│ └──────────┘ │ [Equip]  │               │
│ ┌╌╌╌╌╌╌╌╌╌╌┐ └──────────┘               │  locked: dashed
│ ┆🏠 Manor  ┆                            │
│ ┆🔒 Reach  ┆                            │
│ ┆Gold league┆ [Craft 🪵76 🪨42]          │
│ (Farm, Park, Factory, Market, Well …)   │
│ [🎨 Themes, skins and decorations]      │
├────────────────────────────────────────┤
│ Tab Bar                                 │
└────────────────────────────────────────┘
```

### Layout Zones

1. Top: title and Resource Bar.
2. Collection count and the three fairness rules.
3. Six groups, one per building type, each holding its base card and three variants.
4. Cosmetics link.
5. Tab Bar.

### Component Inventory

| Zone | Component | Pattern | Interactive |
|---|---|---|---|
| Rules | Collection count; three-bullet fairness list | Text | No |
| Top | First-Visit Card (first visit only) | First-Visit Card | Yes (Got it) |
| Group | Base card (art, name, "Base card · all modes", rule, "✓ In use" or "Use base") | Collectible Card | Yes ("Use base") |
| Group | Variant card (art, name, "Variant · free play only", rule, flavour, Equip / ✓ Equipped) | Collectible Card | Yes |
| Group | Locked variant (dashed, unlock reason, Craft with cost if Workshop) | Locked Item + Confirmation Dialog | Yes (Craft) |
| Footer | Cosmetics link | Button (Ghost) | Yes |

### Information Hierarchy

1. Where cards apply (the fairness rules).
2. What's equipped per building.
3. What each card does.
4. How to get the rest.

## States & Variants

| State / Variant | Trigger | What Changes |
|---|---|---|
| Empty collection | New profile | "0 of 18"; every variant locked with its unlock source |
| Card unlocked | Chapter finished / league reached / crafted | Card becomes full-contrast with Equip |
| Equipped | Equip | "✓ Equipped"; base card shows "Use base"; Battle's Free play copy lists it |
| No Workshop | — | Locked cards show only the unlock reason; the bullet says to build a Workshop |
| Workshop, can't afford | Low resources | Craft button disabled; the cost is still shown |
| Workshop level up | Village | Craft cost drops 15% per level |

## Interaction Map

| Component | Action | Input | Feedback | Outcome |
|---|---|---|---|---|
| Equip | Activate | Tap / click / Enter / Space | Toast "{Card} equipped for free play"; re-render | Loadout updated (one per type) |
| Use base | Activate | Same | Re-render | Variant removed for that type |
| Craft | Activate | Same | Confirmation Dialog ("Cards are never sold for money") → toast | Resources spent; card owned |
| Cosmetics link | Activate | Same | Screen change | Collection |

## Data Requirements

| Data | Source System | Read / Write | Notes |
|---|---|---|---|
| Owned cards, loadout | `meta/cards` via `meta/state` | Read / Write | Only owned cards can be equipped (validated) |
| Variant rules | `engine/variants` | Read | Rule text is the scoring definition's own text |
| Workshop level, wallet | `meta/village`, `meta/state` | Read / Write (craft) | — |

## Events Fired

No analytics. Persistent writes: loadout changes, crafting (wallet spend + ownership).

## Transitions & Animations

Instant re-render; no animation.

## Input Method Completeness Checklist

**Touch**
- [x] Buttons ≥ 44 px
- [x] 2-column grid at 320 px without horizontal scroll (audited)

**Keyboard**
- [x] Every Equip / Craft button reachable in reading order
- [x] Confirmation Dialog traps focus

**Mouse**
- [x] Hover states
- [x] Nothing hover-only

**Gamepad**: not supported.

## Accessibility

- **Tags ("Base card · all modes", "Variant · free play only"):** small caps at 0.68rem, contrast ≥ 4.5:1 (audit fix). Readability at Standard size is in accessibility Open Question 2.
- **Locked cards:** keep full-contrast text with a dashed border; only the art fades.
- **Rules:** the rule text is the scoring rule itself, so what you read is what is scored.

## Localization Considerations

- **Rule text:** the longest is the Artisan Factory (~85 chars); card tiles grow in height.
- **Tags:** two words each; allow wrap.
- **Flavour lines:** short; translate freely.
- **Card names:** proper nouns per locale, kept unique per building.

## Acceptance Criteria

- [ ] The three fairness bullets are visible without scrolling on a 390×664 screen.
- [ ] Equipping a variant changes free play scoring and labels (verified in a free-play game: card label shows the variant name) and changes nothing in ranked, daily, weekly, challenge or story games.
- [ ] Only one variant per building type can be equipped; "Use base" restores the base card.
- [ ] Every locked card states how to unlock it; with a Workshop, Craft shows the exact cost and is disabled when unaffordable.
- [ ] axe-core: 0 serious/critical violations (light and Night).

## Open Questions

- ~~Consolidate Cards and Collection tiles~~ **Resolved:** both use the Collectible Card pattern.
- A variant preview ("try it": a short sandbox board) would help players judge a card before equipping it. Candidate feature.
