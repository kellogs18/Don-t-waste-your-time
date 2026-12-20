# Accessibility Requirements

> **Status**: Approved (tier) · Living document
> **Author**: user + ux-designer (with accessibility-specialist review)
> **Last Updated**: 2026-12-20
> **Accessibility Tier Target**: **Comprehensive**, measured against **WCAG 2.2 AA** for all web UI
> **Platforms**: Installable web PWA, mobile-first (iOS Safari, Android Chrome), desktop browsers
> **Input methods**: Touch (primary), mouse, keyboard. No gamepad.
> **Template**: Accessibility Requirements

This is the project-wide standard every screen spec in `design/ux/` consults. A screen spec that can't meet a row here must say so in its own Open Questions and link back.

---

## Accessibility Tier Definition

**Target tier: Comprehensive.** WCAG 2.2 AA is the measurable bar for everything a browser renders.

**Rationale.**
- **What Plot is:** a turn-based, single-screen puzzle with no timers, no audio, no camera and no reflex input. It has none of the motor barriers that make Comprehensive expensive in action games, and none of the auditory barriers at all.
- **Where the barriers are:** visual (a dense 5×5 board, colour-coded buildings, small score badges) and cognitive (six scoring rules interacting, Well doubling, a story with goals).
- **Why the web stack makes this cheap:** it gives screen-reader, zoom and contrast support nearly for free when the DOM is semantic, and Plot's is. Board tiles, cards and controls are native buttons with accessible names. That makes the screen-reader-for-menus requirement mostly a correctness exercise rather than an engine project.
- **What dropping a tier would cost:** dropping to Standard would under-claim what already works and remove the in-app reduced-motion control. Many players never find the OS setting, and some use the same device as people who need the reverse.
- **Why not Exemplary:** it needs an external audit and a budget we don't have. It's not ruled out for later (see Open Questions).

**Features explicitly in scope (beyond the tier baseline):**
- **Score-preview everywhere.** Every empty lot shows the exact score change before you commit, which is a cognitive assist built into the core rules. It's on by default and can be switched to a two-tap preview in Settings.
- **WCAG 2.1.4 single-key-shortcut toggle.** Plot has single-key shortcuts (1–3, U), so speech-input users need the off switch.
- **Placement hint ("Suggest a spot")** in casual modes, as the Comprehensive "assist mode". It's excluded from competitive modes so it can't change fairness.

**Features explicitly out of scope** (each also listed in Known Intentional Limitations):
- Input remapping: no action needs a key, and every action is reachable by pointer, Tab and Enter.
- HUD repositioning: single-column layout, with the hand already inside thumb reach.
- Subtitles, captions, mono audio, volume controls: the game has no audio.
- High-contrast mode (Exemplary).
- A "read the board" summary command (proposed, not chosen this round).

---

## Visual Accessibility

| Feature | Target Tier | Scope | Status | Implementation Notes |
|---|---|---|---|---|
| Text contrast ≥ 4.5:1 (body), ≥ 3:1 (large text, non-text UI) | Standard | All UI text, all 7 themes | **Done** (2026-12-20) | Tokens `--ink`, `--muted`, `--primary-strong`, `--pos`, `--neg` are ≥ 4.5:1 on `--bg`, `--surface` and `--lot` in every theme. Enforced by `tests/a11y-tokens.test.ts`. Brand green `#668F78` is kept for decorative fills only; text and filled buttons use `--primary-strong`. |
| No opacity-faded text | Standard | Locked items, disabled-looking states | **Done** | Locked cards, lots, achievements, fragments and cosmetics use a dashed border and `--muted` text instead of opacity. Disabled native buttons keep opacity (WCAG-exempt) but always carry an explanation nearby. |
| Minimum text size (menus) | Standard | All screens | Done | Body 1rem (16px). Smallest UI text is 0.68rem (≈ 11px) on card tags, and every one of those is a secondary label. Raise to ≥ 12px if user testing shows trouble (Open Question 2). |
| Minimum text size (HUD) | Standard | Game screen | Done | Score 1.6rem+, hand labels 0.92rem, info line 0.9rem. Tile labels and point badges are 10–11px (fixed so they fit 56px tiles) and scale ×1.1 / ×1.2 with the text-size setting. |
| Adjustable text size | Standard | All screens | **Done** | Settings → Text size: Standard / Large (115%) / Larger (130%). All rem-based UI scales, and the board's height reserve grows with it so the hand stays on screen. Browser zoom to 200% also works (WCAG 1.4.4). |
| Colour-as-only-indicator audit | Basic | All UI | Done (table below) | Every colour signal has an icon, text or sign backup. |
| Colour-vision assist | Standard | Score signals, selection | **Done** | Settings → Colour-vision assist: ▲/▼ glyphs on positive/negative values in popups, tables and stakes; underline (gain) and strike-through (loss) on tile previews; heavy ink outline on the selected card, armed lot and hinted lot. |
| Colorblind palettes (protan/deutan/tritan) | Standard | — | N/A by design | No information is colour-only (see audit), so per-type palettes would add no information. Building colours are mood, not meaning. Verified for the score signals, which are the only red/green pair. |
| Reduced motion | Comprehensive | All animation | **Done** | Settings → Motion: Like my device / Reduced / Full, applied as `html.rm`. Reduced removes the placement settle, card lift, hint pulse, map pulse, line fade and transitions; popups fade without moving; the Festival train is drawn parked. |
| Photosensitivity | Basic | All | Done | No flashes; the fastest repeating animation is a 1.2 s pulse × 3. |
| Theme / background choice | — (cosmetic) | Global | Done | Night theme is a full dark palette and passes the same contrast test. |
| High-contrast mode | Exemplary | — | Not planned | See Known Intentional Limitations. |
| Subtitles / captions | Basic–Comprehensive | — | N/A | No audio or voice. Story dialogue is text already. |

### Colour-as-Only-Indicator Audit

| Location | Colour Signal | What It Communicates | Non-Colour Backup | Status |
|---|---|---|---|---|
| Building tiles and cards | 6 building colours | Building type | Distinct SVG icon + text label on every tile, card and chip | Resolved |
| Score preview on empty lots | Green / red / grey number | Gain / loss / no change | Signed number (+3, −2, 0); colour-vision assist adds underline / strike-through | Resolved |
| "+N" popup after a move | Green / red | Points gained / lost | Signed number; ▲/▼ with assist | Resolved |
| Tile point badge | Red for negative | Building is losing points | Minus sign | Resolved |
| Battle report ± column, stakes | Green / red | You ahead / behind | Signed numbers; ▲/▼ with assist; headline "Victory!/So close/A draw" | Resolved |
| Selected card | Darker border, lift | Which card is in hand | `aria-pressed`; ink outline with assist | Resolved |
| Armed lot (two-tap mode) | Primary ring | Next tap builds | Info line says "Tap again to build"; dashed outline with assist | Resolved |
| Costly-move marks (end screen) | Red ring | Estimated missed points | Numbered badge (1–3) matching a numbered list | Resolved |
| League badges | League colour | Which league | Icon + league name | Resolved |
| Town identity badge (story) | Identity colour | Town character | Text name ("Garden town") | Resolved |
| Valley map towns | Identity colour | Town character | Chapter list below the map repeats identity and status in text | Resolved |
| Village districts | Ground colour | District | District headings and lot list below the map | Resolved |
| Goal checklist | Primary colour on done | Goal met | ✓ / ○ / … marks + "(done)/(not yet)" screen-reader text | Resolved |

---

## Motor Accessibility

| Feature | Target Tier | Scope | Status | Implementation Notes |
|---|---|---|---|---|
| Target size | Standard (WCAG 2.5.8) | All interactive elements | **Done** | Minimum 44×44 px everywhere, board tiles ≥ 56 px. Exceptions: village map polygons (73×37, a decorative shortcut with the full-size lot list as the alternative) and the 24 px settings checkbox, whose 44 px label is the real target. |
| No timing, no holds, no rapid input | Standard | All | Done by design | Turn-based. Nothing times out. No hold or drag gestures; everything is a single tap or click. |
| Keyboard operation of every action | Standard (WCAG 2.1.1) | All screens | **Done** | All controls are native buttons. Board is one Tab stop with arrow keys / Home / End moving between lots (roving tabindex); Enter/Space builds; Esc deselects. |
| Single-key shortcuts can be turned off | Standard (WCAG 2.1.4) | Game screen | **Done** | Settings → Single-key shortcuts (1–3, U). Ctrl/⌘+Z undo always works. Shortcuts never fire while typing. |
| Two-step commit option | Comprehensive | Board | Done | Settings → turning off "Show the score change on every lot" makes building a two-tap action (preview, then confirm), which guards against tremor mis-taps. |
| Undo | Standard | Board | Done | One undo of the last placement. |
| Input remapping | Standard | — | N/A | No action requires a specific key; the shortcut toggle covers the WCAG need. |
| HUD repositioning | Comprehensive | — | N/A | Single-column layout; the hand sits at the bottom within thumb reach on phones and centred on desktop. |
| One-hand play | — | All | Done by design | Every action is a single tap reachable with one thumb on a 375 px phone. |

---

## Cognitive Accessibility

| Feature | Target Tier | Scope | Status | Implementation Notes |
|---|---|---|---|---|
| Preview before commit | Comprehensive | Board | Done | Every empty lot shows the whole-board score change, including effects on existing buildings. The info line explains which neighbours change. |
| Assist mode ("Suggest a spot") | Comprehensive | Free play, story chapters | **Done** | 💡 highlights the best *immediate* spot and says it doesn't plan ahead. Not offered in ranked, daily (incl. practice), weekly or friend challenges. |
| Practice before stakes | Standard | First run | **Done** | New players see "Learn to build" first. Ranked and the official daily each offer a practice town first until one game is finished. The tutorial never overlays a ranked duel. First-Visit Cards explain Village, Cards and Community once. |
| Tutorial persistence | Standard | Tutorial, rules | Done | "?" opens the rules on any game screen; Settings → Show the tutorial again. |
| Objective clarity | Standard | Story chapters | Done | Goals button (🎯 n/4) is one tap away during play and lists every goal with progress. Everything characters said is kept in the same panel. |
| Pause anywhere | Basic | All | Done by design | Nothing runs without input. Leaving and returning resumes exactly, including ranked duels. |
| Reading time | Standard | Toasts, dialogue | **Done** | Toasts stay at least 5 s (80 ms per character, max 10 s) and never carry the only copy of actionable information; the visit-link fallback is a dialog. Story lines stay until the next move and are re-readable in Goals. |
| Error prevention for destructive actions | Standard (WCAG 3.3.4) | Reset data, delete city, leave a chapter mid-game | Done | Confirmation dialogs with plain consequences. |
| Plain explanations of results | Standard | End screen, battle report, chapter ending | Done | Breakdowns per building type, "Why" bullets in plain language, estimates labelled as estimates. |
| Cognitive load | Comprehensive | Per system (see matrix) | Documented | The game asks the player to track 3 cards, the board and one score. Story adds up to 4 goals, all visible on demand. |

---

## Auditory Accessibility

Plot has **no audio**: no music, no SFX, no voice. Every row is N/A, and there is no audio-only information. If audio is ever added, this section must be filled in before it ships, and every sound must have a visual equivalent (already true of everything that would plausibly get a sound: placements have popups, wins have headlines).

### Gameplay-Critical SFX Audit

| Sound Effect | What It Communicates | Visual Backup | Caption Required | Status |
|---|---|---|---|---|
| — none — | — | — | — | N/A |

---

## Platform Accessibility API Integration

| Platform | API / Standard | Features Planned | Status | Notes |
|---|---|---|---|---|
| Web (all) | WAI-ARIA 1.2, HTML semantics | Native buttons, `role="dialog"` + `aria-modal`, `aria-live` regions (score, info line, toasts), `aria-pressed` on cards, `role="progressbar"` on meters | Done | `lang="en"` set. |
| iOS | VoiceOver (Safari) | Menu and board navigation | Untested on device | Expected to work from semantics. Verify on hardware (Open Question 1). |
| Android | TalkBack (Chrome) | Menu and board navigation | Untested on device | Same. |
| Desktop | NVDA / JAWS / VoiceOver (macOS) | Full navigation | Partly tested (Chromium accessibility tree via axe) | Manual pass pending. |
| OS preferences | `prefers-reduced-motion` | Default for the in-app Motion setting | Done | Changing the OS setting live updates the app while Motion = "Like my device". |

---

## Per-Feature Accessibility Matrix

| System | Visual Concerns | Motor Concerns | Cognitive Concerns | Auditory Concerns | Addressed | Notes |
|---|---|---|---|---|---|---|
| Board and hand (all modes) | Small tile badges; colour-coded types | Precise taps on 56 px tiles | Six interacting rules; Well doubling | None | Yes | Labels + icons; previews; ×1.2 badge scaling; arrow-key grid; two-tap option. |
| Ranked duel | Score comparison | None | Stakes anxiety; understanding a loss | None | Yes | Practice-first; stakes shown before starting; "Why" bullets; league floor protection explained. |
| Daily / weekly / friend challenges | — | — | Official vs practice | None | Yes | Labels "practice", "official"; daily never overwritten. |
| Story campaign | Long text, portraits | — | Reading load; 4 goals | None | Yes | Letters in a high-contrast paper card; goals panel; dialogue log; story lines re-readable. Very small phones clip lines > ~130 chars to 3 lines; tap opens the full text. |
| Village | Isometric SVG map | Small polygons | Costs and requirements | None | Yes | Map is `aria-hidden`; full lot list with buttons; requirement reasons in words. |
| Cards | Card grid density | — | Variant rules text | None | Yes | Each card states its rule in words; "free play only" tag. |
| Community / visits | — | — | Self-reported data | None | Yes | "Can't be verified" note on visits. |
| Share card image | Image-only output | — | — | None | Partial | The PNG has no alt text when shared to other apps; the text share always accompanies it (Open Question 3). |
| Settings | — | Segmented radios | — | None | Yes | Native radio groups in a labelled `fieldset`; visible focus. |

---

## Accessibility Test Plan

| Feature | Test Method | Test Cases | Pass Criteria | Responsible | Status |
|---|---|---|---|---|---|
| Contrast tokens | Automated: `tests/a11y-tokens.test.ts` | 5 text tokens × 3 backgrounds × 7 themes + button text | All ≥ 4.5:1 | CI (unit tests) | **Passing** |
| Rendered contrast, names, roles | Automated: axe-core 4 in Playwright | 18 screen states incl. Night theme, tutorial, modals | 0 serious/critical violations | ux-designer | **Passing** (2026-12-20) |
| Target size | Automated: element-box scan | Same 18 states | No interactive element < 44 px except the two documented exceptions | ux-designer | **Passing** |
| Keyboard-only play | Scripted + manual | Start game, select via 1–3, move with arrows, build with Enter, undo, open/close modal | Full game completable; focus visible; focus trapped in dialogs | ux-designer | **Passing** (scripted) |
| Text size Larger | Scripted on iPhone SE / 13 | Battle, story chapter, village, cards | No horizontal scroll; hand visible on 13; on SE the bar may wrap to 2 rows | ux-designer | **Passing** |
| Reduced motion | Scripted | Placement, hint, popups, maps | Tile `animation-name: none`; no movement; popups fade only | ux-designer | **Passing** |
| Colour vision | Manual: Coblis/Chrome DevTools emulation (protan, deutan, tritan, achromat) | Board with previews, battle report, end screen | All score signals readable via sign / glyph | ux-designer | Pending manual pass |
| Screen readers | Manual: VoiceOver iOS, TalkBack, NVDA | Full first-run → practice → ranked → report | Every control announced with name and state; board position announced; live score updates | ux-designer | Pending |
| User testing | 2–3 players with low vision / motor / cognitive needs | Practice, ranked, story chapter 1 | Completes without assistance; no confusion about results | producer | Not scheduled |

---

## Known Intentional Limitations

| Feature | Tier Required | Why Not Included | Risk / Impact | Mitigation |
|---|---|---|---|---|
| Input remapping | Standard | No action requires a key; all are pointer- and Tab/Enter-reachable | Low | Shortcut toggle (WCAG 2.1.4); Ctrl/⌘+Z fixed |
| HUD repositioning | Comprehensive | Single column; nothing to move | Low | Hand in thumb zone; landscape/desktop centred |
| Audio features (subtitles, mono, volume, captions) | Basic–Comprehensive | No audio exists | None today | Section must be completed before any audio ships |
| High-contrast mode | Exemplary | Beyond tier | Low–medium for low-vision players | All tokens AA; text size up to 130% plus browser zoom; Night theme |
| "Read the board" summary | Comprehensive (screen-reader depth) | Not chosen this round | Medium for blind players: exploring 25 tiles one by one is slow | Every tile announces position, building and points; arrow keys make it fast. Revisit after screen-reader testing |
| Share-image alt text | Standard | Web Share passes files without alt metadata | Low | Text share sent alongside (city name, score, emoji grid) |
| Story line clipping on very small phones | Standard (reflow) | Space on 320 px screens | Low | Tap the line for the full text; everything is also in the Goals log |

---

## Audit History

| Date | Auditor | Type | Scope | Findings Summary | Status |
|---|---|---|---|---|---|
| 2026-12-20 | ux-designer (axe-core 4 + scripted checks) | Automated + heuristic | 15 screens / states, light theme | **Before:** colour-contrast failures on every screen (muted text 4.39:1; brand-green text 3.6:1; white-on-green buttons 3.64:1; preview deltas 4.49:1); voice-control label mismatch on 16 village lot buttons; empty table header; 2 targets < 44 px; no dialog focus trap; toasts 2.2 s; single-key shortcuts not switchable; no grid arrow keys; first game could be a ranked duel under the tutorial | Fixed same day |
| 2026-12-20 | ux-designer | Re-audit | 18 states incl. Night theme, modals, tutorial | 0 axe violations; 2 documented target exceptions | Closed |

---

## External Resources

| Resource | URL | Relevance |
|---|---|---|
| WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | The measurable bar for this project (AA) |
| WAI-ARIA Authoring Practices: Grid / Dialog | https://www.w3.org/WAI/ARIA/apg/ | Roving-tabindex board and modal behaviour |
| Game Accessibility Guidelines | https://gameaccessibilityguidelines.com | Game-specific checklist |
| axe-core | https://github.com/dequelabs/axe-core | Automated audit engine used above |
| AbleGamers Player Panel | https://ablegamers.org/player-panel/ | Paid user testing with disabled players |

---

## Open Questions

| Question | Owner | Deadline | Resolution |
|---|---|---|---|
| 1. Do VoiceOver (iOS) and TalkBack announce the board and live score sensibly on real devices? | ux-designer | Before public launch | Pending device test |
| 2. Are 0.68–0.75rem secondary labels (card tags, stat labels) readable for older players at Standard size? | ux-designer | First user test | Pending |
| 3. Can the share flow carry alt text for the city image? | ui-programmer | Next share-card change | Pending |
| 4. Is a "Read the board" command worth adding after screen-reader testing? | user (creative director) | After Q1 | Deferred |
| 5. Exemplary tier (external audit, high-contrast mode) once the online release has a budget? | producer | Online release planning | Deferred |
| 6. Player journey map doesn't exist yet; author `design/player-journey.md` so specs can cite emotional state per phase | user | Before next UX pass | Open |
