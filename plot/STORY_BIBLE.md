# Story bible: *The Valley That Forgot Its Name*

*Every little town has a story.*

This is the hand-written reference for the campaign's world, tone and mystery. The full chapter scripts and character sheets are generated from the shipped content: see [CHAPTERS.md](CHAPTERS.md) and [CHARACTER_GUIDE.md](CHARACTER_GUIDE.md) (`npm run story:docs`).

## Premise

A valley of seven small towns grew up along one railway line. When the trains stopped, the towns emptied slowly and the valley "forgot itself": its festival, its shared bread, even its name. Elias Marlow, the retired stationmaster of Old Station, writes to the player asking for help restoring the towns one at a time, in the order the line runs, so that the **Festival of Lights** can be held again.

Nothing is wrong with the valley except neglect. There's no villain, no disaster and no magic. The stakes are small and personal: a shop bell, a mill wheel, a kingfisher, a pump outside someone's front door.

## Tone and writing rules

- Warm, short and specific. One concrete detail beats three adjectives (the good string, the goat called Duchess, the bench that's level because Henri checked four times).
- Occasionally funny, usually through character rather than jokes.
- No generic motivational phrases ("You've got this!", "Amazing job!"). Characters react to *what the player built*, in their own voice.
- No melodrama, no apocalypse, no evil corporation, no chosen one, no fantasy tropes.
- Characters never scold. A missed goal gets "a start with potential", not failure language. The recovering ending is still a kind ending.
- Lines are short enough for a phone screen: ideally under 140 characters in play, longer only in letters.

## Structure

| # | Town | Featured | Theme | Fragment |
|---|------|----------|-------|----------|
| 1 | Willowbrook | Clara Finch | housing, food, a gathering place | The photograph |
| 2 | Millhaven | Amélie Roux | farming and selling | A letter from the mill |
| 3 | Bellwater | Noah Pell | water and wellbeing | A return ticket |
| 4 | Ironwood | Henri Dubois | industry vs. sleep | Henri's mother's recipe |
| 5 | Market Cross | Sofia Arandi | trade and connection | A Festival invitation |
| 6 | Fernhill | Noah Pell | building vs. keeping the wood | Half a map |
| 7 | Old Station | Elias Marlow | a little of everything: the regional centre | The last timetable |

Each chapter has an Elias letter, a town background, an introduction from the featured character, one **main mission** (usually 2–3 parts), **two side goals**, one **personal request**, up to **three milestones** and one or two **neighbourhood reactions**. Its ending is chosen from the finished board (see *Endings*).

Finishing a chapter at any result unlocks the next one and its fragment. Meeting the main mission marks the town **Restored**; otherwise it's **Recovering** and can be revisited any time. The finale opens once all seven are finished, whether or not all are restored: it rewards completion, not score.

## The mystery

Read in order, the seven fragments tell one story with no reversal. Each clue only adds to the last.

1. **Photograph** (Willowbrook). A Festival crowd on the Old Station platform, holding lanterns. The banner is torn: "…HORN VALE". A boy in an oversized porter's cap. *Seeds: the name ends in "-horn Vale", the Festival happened at the station, and there's a boy.*
2. **Letter** (Millhaven). Towns sent food on the **Festival Special**, a train along the line. "Tell the young porter he may have the first cup if he keeps the lanterns dry." *Seeds: the train; the porter again.*
3. **Ticket** (Bellwater). A Festival Special return, hand-punched "E.M." and "Kept for next year." *Seeds: the initials. Noah asks the obvious question.*
4. **Recipe** (Ironwood). "Lanthorn loaves… keep one back for the porter boy." Lanthorn is an old word for lantern. *Seeds: the missing syllables. In the chapter 4 letter Elias admits "E.M." is him.*
5. **Invitation** (Market Cross). "The Special leaves Market Cross at six." Sofia remembers a serious porter boy shouting times through a tin cone. *Elias, in the chapter 5 letter, guesses "Lanthorn Vale" for the first time.*
6. **Map** (Fernhill). The left half of the line map, titled "LANTH—", with a child's note: "I will run it again when I'm stationmaster. — E."
7. **Timetable** (Old Station). "Lanthorn Vale Railway. Festival Special: all stations, six until late", co-signed "E. Marlow, junior porter, who will keep it until it runs again." The other half of the map is behind it.

**Resolution.** The valley's name is **Lanthorn Vale**. Elias was the boy in the photograph, the porter who kept the lanterns dry and the one who punched his own ticket for next year. He didn't forget the name so much as stop saying it when there was nothing left to run. The finale puts the two halves of the map together, the Festival Special comes round the bend, and the lanterns go up down the valley.

**Consistency rules (enforced by tests):**
- The full name "Lanthorn Vale" appears in no fragment before the timetable, and in no chapter text before chapter 5.
- The photograph contains "HORN VALE", the recipe "Lanthorn", the map "LANTH".
- "E.M." (ticket), "— E." (map) and "E. Marlow" (timetable) all point to Elias Marlow, and chapter 4's letter confirms it.

## Characters

Four main characters recur across the campaign; two belong to a single chapter. Full sheets, with illustration notes, greetings by friendship level and Festival farewells, are in [CHARACTER_GUIDE.md](CHARACTER_GUIDE.md).

- **Elias Marlow**: retired stationmaster, the letter writer. Courteous, precise, quietly sentimental.
- **Clara Finch**: Willowbrook's shopkeeper. Brisk, funny, keeps every receipt.
- **Amélie Roux**: young Millhaven farmer. Optimistic, impatient, has a goat.
- **Noah Pell**: caretaker of parks and waterways. Says little and means it.
- **Henri Dubois**: former Ironwood works foreman. Gruff, proud, secretly bakes.
- **Sofia Arandi**: travelling trader at Market Cross. Warm, shrewd, theatrical.

## Friendship

Five levels: Stranger → Acquaintance → Friend → Close friend → Kindred spirit. Points come from **story goals only**: each goal lists who it pleases, and counts once however many times it's met. Elias also gains a point per fully restored town. Score never changes friendship, and friendship never changes scoring. Higher levels unlock warmer greetings, alternative intro lines on replays, and warmer Festival farewells.

## When characters speak

Dialogue appears in the line under the board, never as a pop-up, and only for:
- an objective completing (its line, once per play);
- a milestone (an early turn, the halfway point or the run-in, or a specific goal being met);
- a significant neighbourhood combination (e.g. a House against a Factory in Willowbrook or Ironwood, four Farms in a row in Millhaven).

At most one line shows per placement; if several are due, the rest wait for the next placements. Ordinary placements get the usual score explanation and no dialogue. Everything said so far can be re-read in the Goals panel.

## Endings

An ending is assembled only from what's true of the finished board:
1. **Restored or recovering**, from the main mission on the final board.
2. **Town identity**, from six board dimensions (agriculture, commerce, industry, wellbeing, residential, connectivity), each compared with its typical value on a greedy benchmark board. The strongest dimension names the town (Farming / Market / Working / Garden / Family / Crossroads); if every dimension is within 20% of typical, it's a **Thriving** town. The featured character reacts in their own words.
3. **What you built**: up to three board facts, each produced by a check that measured it ("3 Farms share row 2, worth 12 points of harvest between them").
4. **Personal request** thanks, only if it was met.
5. The **fragment**, and Elias's **postscript**, which moves the mystery on.

## Finale

The valley map at dusk: each town drawn in the colour of its identity from your latest visit, with a lantern at each restored town. The cast gathers on the platform, the Festival Special arrives, the two halves of the map read "Lanthorn Vale", and each character gets one farewell line chosen by friendship level. The closing scene is deliberately restrained: no speech, no fireworks. Elias gets as far as "Well," and waves the train in.
