# Interaction Pattern Library

> **Status**: Stable (all patterns below are implemented and covered by browser tests unless marked Draft)
> **Author**: user + ux-designer
> **Last Updated**: 2026-12-20
> **Version**: 1.0
> **Engine / UI framework**: Web (TypeScript, plain DOM via `h()` in `src/ui/dom.ts`), CSS custom properties for themes
> **Related documents**: `design/accessibility-requirements.md` (non-negotiable a11y rules) · `design/ux/hud.md` · `design/ux/*.md` screen specs
> **Template**: Interaction Pattern Library

A screen spec says "uses **Select-then-Place**" instead of re-describing it. When a behaviour changes, it changes here first.

---

## Overview

Plot is a one-thumb, turn-based game in a browser. Every pattern follows five rules:

1. **One tap does one thing**, and nothing is timed. There are no holds, drags or swipes; every action works with a single tap, click, or Enter/Space.
2. **Show the consequence before the commitment.** Building previews show the exact score change, costs are shown before spending, and stakes are shown before a ranked duel.
3. **Never colour alone.** Every colour signal carries an icon, a text label, a sign or a glyph (see the accessibility doc's colour audit).
4. **Everything is a native element.** Buttons are `<button>`, choices are radios or checkboxes, dialogs are `role="dialog"`. Custom widgets need a written reason.
5. **Calm feedback.** Short animations (≤ 600 ms, popups ~1.1 s), nothing flashes, and everything collapses to a fade or nothing under Reduce motion.

---

## Pattern Catalog

### Pattern Catalog Index

| Pattern | Category | One line | Used in |
|---|---|---|---|
| Button (Primary) | Control | The one main action on a panel | All screens |
| Button (Secondary / Ghost) | Control | Other actions | All screens |
| Button (Destructive) | Control | Irreversible data loss | Settings |
| Icon Button | Control | 44 px square icon action with a text accessible name | Headers, game score bar |
| Text Link Button | Control | Inline navigation inside a sentence | Chapter end, rewards |
| Toggle | Control | On/off preference | Settings |
| Segmented Choice | Control | Pick one of 2–4 options | Settings |
| Text Field Dialog | Input | Name something | Rename city, village, display name |
| Modal Dialog | Overlay | Focused task over the current screen | Settings, goals, build sheet, card craft |
| Confirmation Dialog | Overlay | Confirm a consequential action | Reset, delete, leave chapter |
| Two-Path Choice | Overlay | Recommend a path, allow the other | Practice-first prompts (ranked, daily) |
| Toast | Feedback | Brief confirmation | Build, equip, copy |
| Tab Bar | Navigation | Five top-level destinations | Battle, Village, Story, Cards, Community |
| Screen Replace + Back | Navigation | One screen at a time, back arrow in header | All |
| Deep Link Intake | Navigation | `#challenge=` / `#visit=` links | Challenge, visit |
| Select-then-Place | Game | Pick a card, then a lot | Game board |
| Score Preview | Game | Every empty lot shows its score change | Game board |
| Two-Tap Commit | Game | Preview tap, confirm tap (hints off) | Game board |
| Placement Popup | Feedback | "+N" over the placed tile | Game board |
| Explanation Line | Feedback | One-line "why" under the board | Game board |
| Story Line | Feedback | A character speaks in the explanation line | Story chapters |
| Single Undo | Game | Take back the last placement only | Game board |
| Placement Hint | Assist | Highlight the best immediate spot | Free play, story |
| Roving Grid | Navigation | Board is one Tab stop; arrows move | Game board |
| Goals Panel | Data display | Story goals with progress, plus a log | Story chapters |
| Collectible Card | Data display | One tile for rule variants and cosmetics: art, name, tag, text, state, action | Cards, Collection |
| First-Visit Card | Onboarding | One-time dismissible "what is this?" panel | Village, Cards, Community |
| Locked Item | Data display | Dashed card with the unlock reason | Cards, collection, village, story, achievements |
| Cost Chips / Resource Bar | Data display | Resources as icon + number; the bar opens a "what are these for" sheet | Battle, village, cards, rewards |
| Odometer | Feedback | Numbers roll digit by digit; count up on first view | Game score, end, battle report |
| League Badge + Meter | Data display | League icon + name; progress to next | Battle, lobby, report, community |
| Earned List | Feedback | What a finished game paid out | End, report, chapter end |
| Static Board | Data display | Read-only 5×5 (full or mini) | End, report, gallery, chapter end |
| Map + List Alternative | Data display | Decorative SVG map with an equivalent list | Village, valley |
| Empty / Error / Loading States | Feedback | Standard copy and treatment | All |

---

## Patterns

### Standard Control Patterns

#### Button (Primary)

**Category**: Control · **Used in**: every screen · **Status**: Stable

**Description**: The single most important action in a panel or screen ("Find a rival", "Build today's town", "Start the duel"). At most one per panel; a second primary in the same view means the hierarchy is wrong.

**Specification**:
- **Styling:** `.btn.primary` with a `--primary-strong` fill, white text (≥ 4.5:1 in every theme) and a 3 px bottom shadow. `.big` is the full-width variant for the screen's main call to action.
- **Size and text:** minimum 44 px tall; labels are verbs ("Build", "Start the duel"), never "OK".
- **States:** default / hover (lift) / active (press down) / focus-visible (3 px `--primary-strong` outline, 2 px offset) / disabled (opacity 0.45, always with a visible reason nearby).
- **Input:** tap, click, Enter or Space; native `<button type="button">`.
- **Reduced motion:** no lift or press transform.

**When to use**: the action most players want next. **When not to use**: destructive actions (use Destructive), or navigation inside text (use Text Link Button).

#### Button (Secondary / Ghost)

**Category**: Control · **Status**: Stable

**Description**: The other actions: "Practice this map", "🃏 Cards", "Done". `.btn` has an outline in `--primary-strong`; `.btn.ghost` uses a neutral line colour and is for tertiary actions. `.small-btn` is the 44 px-tall compact form for inline rows (score bar, sheets).

**Specification**: same states, input and focus as Primary. An icon prefix (emoji) is decorative; the label must stand alone without it.

#### Button (Destructive)

**Category**: Control · **Used in**: Settings → Reset all local data · **Status**: Stable

**Specification**: `.btn.danger-ghost` (red outline) opens a Confirmation Dialog. The irreversible action inside is `.btn.danger` (filled `--neg`). The label states the consequence ("Yes, reset everything").

#### Icon Button

**Category**: Control · **Status**: Stable

**Description**: A 44×44 square button with a glyph: ← back, ? rules, 📓 notebook, ✎ rename, 💡 hint, ✕ close.

**Specification**: must have an `aria-label` that says the action ("Back to menu", "Suggest a spot", "Rename village"); `title` matches it for mouse users. The glyph is never the only information on desktop.

**When not to use**: an action a new player must discover unaided. Pair it with a text button elsewhere, or use a labelled button.

#### Text Link Button

**Category**: Control · **Used in**: "score details" (chapter end), "see cards" (rewards) · **Status**: Stable

**Specification**: `<button class="link">`, underlined `--primary-strong` text, hit area padded to 44 px tall. Use it only inside a sentence or a list row; standalone actions use the Secondary button.

#### Toggle

**Category**: Control · **Used in**: Settings (score previews, colour-vision assist, single-key shortcuts) · **Status**: Stable

**Specification**: a native checkbox inside a `<label class="toggle">`. The whole label (≥ 44 px tall) is the target. Changes apply immediately, with no Save button. Any consequence that isn't obvious gets a muted helper line below.

#### Segmented Choice

**Category**: Control · **Used in**: Settings → Text size, Motion · **Status**: Stable

**Specification**: a `<fieldset>` with a `<legend>`, holding 2–4 native radio inputs visually styled as equal-width 44 px tiles. The checked tile gets a `--primary-strong` border and tint. Arrow keys move between options (native radio behaviour) with a visible focus ring. The choice applies immediately.

**When not to use**: more than 4 options or labels longer than about 14 characters. Use a list of radios instead.

#### Text Field Dialog

**Category**: Input · **Used in**: Rename city, Name your village, Your name · **Status**: Stable

**Specification**:
- **Structure:** a Modal Dialog wrapping a `<form>` with one labelled text input and a primary "Save" button.
- **Validation:** `maxlength` is enforced, and input is cleaned (control and bidi characters stripped) before saving.
- **Keys and focus:** Enter submits; Esc cancels; focus starts in the field.

### Overlay Patterns

#### Modal Dialog

**Category**: Overlay · **Used in**: Settings, Goals, village build/upgrade sheets, rename, craft confirm · **Status**: Stable

**Description**: A bottom sheet on phones and a centred card on wider screens, for a focused task that doesn't need its own URL.

**Specification**:
- **Markup:** `role="dialog"`, `aria-modal="true"`, `aria-label` = title; the header shows the title and a ✕ Icon Button.
- **Opening:** focus moves to ✕, and everything behind the dialog gets `inert` (no clicks, no focus, hidden from assistive tech).
- **Keyboard:** Tab and Shift+Tab cycle inside the dialog (with a fallback trap for browsers without `inert`).
- **Closing:** Esc, ✕, or a tap on the backdrop closes it; focus returns to the element that opened it.
- **Navigation:** switching screens removes any open dialog.

**When not to use**: content players will want to return to or share (use a screen), or anything longer than about 2 phone screens.

#### Confirmation Dialog

**Category**: Overlay · **Used in**: Reset data, delete city, start another chapter mid-game, craft a card · **Status**: Stable

**Specification**: a Modal Dialog with a one-sentence consequence and two buttons: "Cancel" (ghost) and the verb (primary, or danger when destructive). It's only for consequential or irreversible actions; routine actions never ask.

#### Two-Path Choice

**Category**: Overlay · **Used in**: "Play a practice town first?" (first ranked attempt) · **Status**: Stable (new in this pass)

**Description**: When the game recommends a path but the player may know better, it offers both, recommended first.

**Specification**: a Modal Dialog with a one-sentence reason, the recommended path as a Primary button ("🌱 Practice first") and the alternative as a Ghost button worded as the player's own claim ("I know the rules: find a rival", "Play today's official town"). It's shown at most until the recommendation stops applying (here: one finished game). Used before the first ranked duel and before the first official daily.

**When not to use**: to nag. If players pick the alternative most of the time, remove the prompt.

#### Toast

**Category**: Feedback · **Used in**: "Park built", "Cottage equipped", "Visit link copied" · **Status**: Stable

**Specification**:
- **Placement:** bottom-centred pill, above the tab bar when one is present.
- **Semantics:** `role="status"`, `aria-live="polite"`.
- **Duration:** visible for max(5 s, 80 ms × characters), capped at 10 s.
- **Content rule:** never carries the only copy of actionable information. Links, codes and errors that need action go in a dialog.

### Navigation Patterns

#### Tab Bar

**Category**: Navigation · **Used in**: Battle, Village, Story (valley), Cards, Community · **Status**: Stable

**Specification**:
- **Placement:** fixed bottom bar with five equal buttons (icon + label, 56 px tall), safe-area aware; on ≥ 700 px screens it becomes a centred floating bar.
- **State:** the active destination has `aria-current="page"`, ink text and a tinted background; inactive icons are desaturated.
- **When shown:** it's hidden on game, lobby, report, chapter, settings-style and visit screens, so the board gets the whole screen and focused flows have one way back.

#### Screen Replace + Back

**Category**: Navigation · **Status**: Stable

**Specification**:
- **Rendering:** one screen is rendered at a time (`show()`). It scrolls to the top, focuses the screen's `<h1>` (no visible outline) for screen-reader orientation, and removes stale dialogs.
- **Back:** the header's ← Icon Button names its destination in `aria-label` ("Back to battle", "Back to the valley").

**Back-target rules**:

| Screen | Back target |
|---|---|
| Tab destinations | — (no back) |
| Game | Battle tab (the game is saved) |
| Ranked lobby, battle report | Battle |
| End screen | Battle (campaign: chapter ending) |
| Chapter intro, chapter end, notebook, finale | Valley |
| Results, Gallery, Collection | Community |
| Visit | Battle |

#### Deep Link Intake

**Category**: Navigation · **Used in**: `#challenge=…`, `#visit=…` · **Status**: Stable

**Specification**:
- **Handling:** the hash is validated (size, charset, schema, version) and then cleared with `history.replaceState`, so reloads and shares don't replay it.
- **Invalid links:** these show an error dialog or toast in plain words ("That visit link is damaged or out of date") and land on Battle.
- **Rendering:** imported text is only ever rendered as text.

#### Roving Grid

**Category**: Navigation · **Used in**: game board · **Status**: Stable (new in this pass)

**Specification**:
- **Tab order:** the 5×5 board is a single Tab stop (`tabindex="0"` on one tile, `-1` on the others).
- **Movement:** ←↑→↓ move focus by one lot (stopping at edges); Home and End go to the row's first and last lot.
- **Actions:** Enter/Space acts as a tap; a pointer tap also moves the roving focus.
- **Announcement:** each tile's accessible name gives position, contents and points ("row 2, col 3: Park, 3 points" or "…: empty lot. House here: +4 points").

### Game-Specific Patterns

#### Select-then-Place

**Category**: Game input · **Used in**: every game mode · **Status**: Stable

**Description**: The core verb. The hand shows 3 cards; you pick one, then tap an empty lot.

**Specification**:
- **Picking a card:** tap a card to select it (`aria-pressed="true"`, lift, coloured border). Tapping it again, or pressing Esc, deselects.
- **Placing:** tap an empty lot to build. With no card selected, the tap shows "Pick a building from your hand first." and nudges the hand. Tapping a built lot shows its score and rule.
- **Shortcuts:** 1–3 select a card (if shortcuts are on).
- **After placing:** the drawn card refills the same hand slot; the Placement Popup, Explanation Line and score update follow.

**Accessibility**: cards are buttons named "House. 1 pt, +2 per adjacent Park…", so the rule is spoken with the card.

#### Score Preview

**Category**: Game feedback · **Status**: Stable

**Specification**:
- **What it shows:** while a card is selected, every empty lot shows the whole-board change if built there, as a signed number (pos/neg/zero styles; ▲▼ / underline / strike with colour-vision assist).
- **Hover:** on hover or focus the lot ghosts the building and the Explanation Line names every neighbour that changes.
- **Accuracy rule:** the preview must equal the actual change. This is tested on every move in the acceptance suite.

#### Two-Tap Commit

**Category**: Game input · **Status**: Stable

**Specification**: with "Show the score change on every lot" off, the first tap on a lot arms it (ring, ghost, its preview), and the info line says "Tap again to build". A second tap on the same lot builds; a tap elsewhere re-arms there. This is the tremor-safe and decision-paced alternative to Score Preview.

#### Placement Popup

**Category**: Feedback · **Status**: Stable

**Specification**: a "+N", "−N" or "0" rises over the placed tile for about 1.1 s (fade only under Reduce motion) and is `aria-hidden` (the live score and Explanation Line carry the information). A tile settle animation (≤ 600 ms) is removed under Reduce motion.

#### Explanation Line

**Category**: Feedback · **Status**: Stable

**Specification**: a single `aria-live="polite"` line under the board. Priority order:
1. the hovered or armed lot's preview explanation;
2. a hint result;
3. the latest Story Line;
4. the selected card's rule;
5. the last move's explanation ("+5: Park 3 · Houses +2").

It is two lines on phones, and never truncated except story lines on the smallest screens.

#### Story Line

**Category**: Feedback · **Used in**: story chapters · **Status**: Stable

**Specification**: a character's portrait (28–32 px) and first name, then their line, rendered inside the Explanation Line. At most one line per placement; queued lines wait for later placements. Tapping the line opens the Goals Panel, whose log keeps everything said. On ≤ 620 px-tall screens it's clamped to 3 lines.

#### Single Undo

**Category**: Game input · **Status**: Stable

**Specification**: "↶ Undo" (icon-only on narrow screens, still named "Undo last move") reverses only the last placement and restores the hand exactly. It's disabled until a move is made and after an undo. Shortcuts: U, Ctrl/⌘+Z.

#### Placement Hint

**Category**: Assist · **Used in**: free play, story chapters only · **Status**: Stable (new in this pass)

**Specification**:
- **Trigger:** 💡 Icon Button "Suggest a spot".
- **With a card selected:** it highlights the best lot for that card.
- **With no card selected:** it selects the best card and highlights its lot.
- **Feedback:** the lot gets a pulsing secondary ring (static under Reduce motion, dashed ink outline with colour-vision assist). The Explanation Line says "Suggestion: Park at row 2, col 3 (+5). It's the best spot right now; it doesn't plan ahead."
- **Lifetime:** the hint clears on any selection or placement.

**When NOT to use**: ranked, daily (including practice replays), weekly, friend challenges. Any mode where scores are compared must offer identical tools to everyone.

#### Goals Panel

**Category**: Data display · **Used in**: story chapters (in game, intro, ending) · **Status**: Stable

**Specification**:
- **Opening:** from "🎯 n/4" in the score bar.
- **Groups:** a Modal Dialog grouping the main mission (with parts), two side goals and the character's request (with portrait).
- **Row marks:** ✓ done, ○ not yet (with "2/3"), and … for an end-of-game rule that is currently holding. A broken end-of-game rule gets plain text: "Not possible this game any more. That's fine."
- **Log:** "Said so far" lists every story line.
- **Footer:** the panel ends with "Story goals never change your score."

#### Collectible Card

**Category**: Data display · **Used in**: Cards (variants), Collection (cosmetics) · **Status**: Stable (new in this pass; replaces the separate card-tile and item layouts)

**Description**: One tile for everything the player collects, so collecting looks and behaves the same everywhere.

**Specification**:
- **Structure:** a `<li>` in a labelled `<ul class="collectible-grid">` (2 columns, 4 on ≥ 560 px). Contents: art, name, optional tag ("Variant · free play only"), body (rule or description), optional italic note (flavour), and a footer.
- **Footer by state:**
  - Owned: "✓ In use / Equipped / Shown" and/or an explicit action button ("Equip", "Use base", "Use", "Show", "Hide"), each with an accessible name that includes the item ("Equip Cottage").
  - Locked: Locked Item treatment with the unlock reason, plus an optional extra action (Craft with cost).
- **Never a whole-card button:** that would forbid nested actions and hide state from screen readers.
- **Variants:** an optional `--c` colour bar for building-linked items.

#### First-Visit Card

**Category**: Onboarding · **Used in**: Village, Cards, Community (first visit each) · **Status**: Stable (new in this pass)

**Specification**: a dashed-border panel at the top of the destination: h2 title, one or two sentences on what the place is for and the rule that matters most (for example "never changes battle rules or scores"), and a "Got it" button. Dismissal is stored in settings (`seenIntro`), and focus moves to the next control on the screen. It's never shown again, and it can't block anything.

**When not to use**: to explain controls (use the tutorial), or for anything the player needs later (put it in Rules).

#### Locked Item

**Category**: Data display · **Status**: Stable (treatment unified in this pass)

**Specification**: a dashed border on the `--bg` background, `--muted` text at full opacity, and an artwork-only fade allowed. It always states how to unlock, in words ("🔒 Finish the story chapter in Willowbrook", "Needs Town Hall level 2"). Locked items stay focusable when they explain something; they're never invisible.

#### Cost Chips / Resource Bar

**Category**: Data display · **Status**: Stable

**Specification**:
- **Form:** icon + number per resource, with an `aria-label` of the full name ("Coins: 127").
- **Placement:** the Resource Bar sits at the top of Battle, Village and Cards.
- **Cost display:** costs appear before any spend. Unaffordable actions show "Not enough resources" with the cost still visible.

#### League Badge + Meter

**Category**: Data display · **Status**: Stable

**Specification**: the badge is icon + league name in a pill tinted with the league colour. The meter is `role="progressbar"` with a value and a label ("Progress to Stone") plus text ("200 to Stone").

#### Earned List

**Category**: Feedback · **Used in**: end screen, battle report, chapter ending · **Status**: Stable

**Specification**: a tinted panel titled "Earned", one row per source ("Victory", "Village harvest", "New card: Cottage" with a "see cards" link) with Cost Chips. It only lists what was actually granted; claims are idempotent, so a replay never shows a reward twice.

#### Static Board

**Category**: Data display · **Status**: Stable

**Specification**: a read-only 5×5 with `role="img"` and a row-by-row text description as its label. The full form shows points; the mini form (reports, gallery) shows icons only. Costly-move marks are numbered badges that match a numbered list.

#### Map + List Alternative

**Category**: Data display · **Used in**: Village (isometric), Valley map · **Status**: Stable

**Specification**: the SVG map is decorative (`aria-hidden`) and built only from fixed shapes and numbers, never user text. Map hotspots are convenience shortcuts; an equivalent list of full-size buttons below carries every function and all state ("House ★★, Village Centre"). Visible button text leads the accessible name, with extra context in screen-reader-only text after it.

### Feedback and State Patterns

#### Empty State

| Where | Copy / treatment |
|---|---|
| Results with no games | Stat tiles show "—"; histogram replaced by "Nothing here yet — your first town will show up here." |
| Gallery | "Your gallery is waiting for its first town." + how towns get saved |
| Battle report history | No "Last battle report" button until one exists |
| Story fragments | "Not yet found", plus where it will be found |
| Museum | "Your season records will hang here." |
| Cards collection | "0 of 18 variants collected" plus unlock reasons on every card |

#### Error State

- **Damaged or old links:** a dialog naming the problem ("This challenge was made with a different version of Plot's rules… Ask your friend to send a new link.") with a way forward.
- **Storage full:** saving to the gallery makes room by removing the oldest cities and says so ("Saved. Made room by removing N oldest"), or asks the player to delete some ("Storage is full — delete a few gallery cities first"). Finishing a game never depends on it.
- **Progression failure:** logged; the game result is already saved and the player is never blocked.

#### Loading State

None needed: all data is local and loads synchronously. If online features arrive, use an inline "Connecting…" row in place of the content, never a blocking spinner over the board.

---

## Animation Standards (motion system)

All motion comes from one token set in `src/ui/styles.css` (§ Motion system) and the helpers in `src/ui/motion.ts`. Screens use only these; no hand-tuned numbers.

| Token | Intent | Spring (d/s/m) → CSS | Duration |
|---|---|---|---|
| `--spring-snappy` | Press feedback, toggles, chips | 18/320/0.6 → `linear()` curve (cubic-bezier fallback) | 260 ms |
| `--spring-smooth` | Panels, sheets, odometer digits | 22/180/1 | 420 ms |
| `--spring-bouncy` | Success moments only (placement, built lot) | 11/160/0.9 | 600 ms |
| `--spring-hero` | Reserved for screen-to-screen | 26/140/1 | 520 ms |
| `--dur-instant/fast/base/slow/story` | Fades, colour | 90 / 160 / 240 / 380 / 700 ms | — |
| `--stagger` | Cascade step (capped at 8 items) | 45 ms | — |
| `--press` | Scale while pressed | 0.96 | — |

**Entrance presets:**
- `rise` is the default for every screen's top-level blocks, applied automatically by `show()` in reading order.
- `slide`, `pop` (success) and `fade` are the other three.
- Entrances play when arriving at a screen, never when the same screen re-renders.

**Signature effects:**
1. **Press feedback** on every tappable element.
2. **Odometer:** the game score rolls digit by digit; final scores and battle-report scores count up from 0.
3. **Success pop** on a placed tile and a newly built village lot.
4. **Filling progress** on the league meter.

**Reduce motion (`html.rm`):** every entrance becomes a 160 ms fade with no stagger, presses don't scale, digits jump, meters don't fill, and loops stop.

| Animation | Token | Reduced motion |
|---|---|---|
| Screen cascade | `rise` + stagger | Fade 160 ms |
| Dialog | scrim `fade`, sheet `rise` | Fade |
| Tile placement | Success pop (bouncy) | Fade |
| Placement popup | ~1 s rise + fade | Fade only |
| Score change | Odometer (smooth, digits right→left 25 ms apart) | Instant |
| Hint pulse | 1.2 s × 3 | Static ring |
| Story line | 350 ms fade-in | None |
| Valley station pulse, lantern glow | 2.2–3 s loop | None |
| Festival train | 9 s once | Drawn parked |

Rule: no animation communicates something that isn't also shown statically.

## Icon Set

`src/ui/icons.ts` holds 24×24 SVG icons drawn in the buildings' style (rounded 1.8 px ink strokes, palette fills): the five destinations, the four resources, trophy, streak (flame), freeze (snow), hint (bulb), goals (target), notebook and lock, plus league medals (one symbol per league). They replace emoji, which render differently on every platform. Icons are always `aria-hidden`; text or an `aria-label` carries the meaning. Typographic marks (✓ ✕ ✎ ★ ♥) stay as text.

## Sound Standards

Plot has no audio. If sound is added: it must be optional (off by default on first launch), have its own volume control, and never carry information that isn't on screen.

---

## Gaps & Patterns Needed

| Gap / inconsistency | Found in | Proposal | Status |
|---|---|---|---|
| Settings is a modal while Results/Gallery/Collection are screens | Community | Acceptable: settings is a short task. Revisit if Settings grows past 2 phone screens. | Accepted |
| Cards (variant grid) and Collection (cosmetics) used different item layouts | Cards, Collection | Consolidated into **Collectible Card**. | Done (2026-12-20) |
| Back targets differ between Results (→ Community) and the end screen (→ Battle) | Navigation | Documented in Back-target rules; consistent with where each is reached from. | Accepted |
| No "Read the board" summary for screen readers | Board | Proposed and deferred (accessibility Open Question 4). | Deferred |
| Onboarding beyond the first game relied on panel copy | Village, Cards, Community | **First-Visit Card** added. | Done (2026-12-20) |

---

## Open Questions

| Question | Owner | Resolution |
|---|---|---|
| Should the Two-Path Choice also appear before the first daily (official, once a day)? | user | **Yes**: built ("Practice before your daily?") |
| Adopt a First-Visit Card for Village/Cards/Community? | user | **Yes**: built |
| Player journey map is missing; pattern choices assume a calm, casual session context | user | Open: author `design/player-journey.md` |
