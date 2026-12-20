import type { BuildingType } from '../engine/buildings';

export type CharacterId = 'elias' | 'clara' | 'amelie' | 'noah' | 'henri' | 'sofia';
export type ChapterId = 'willowbrook' | 'millhaven' | 'bellwater' | 'ironwood' | 'marketcross' | 'fernhill' | 'oldstation';
export type FragmentId = 'photograph' | 'letter' | 'ticket' | 'recipe' | 'invitation' | 'map' | 'timetable';
export type Identity = 'farming' | 'market' | 'working' | 'garden' | 'family' | 'crossroads' | 'thriving';
/** 0 stranger · 1 acquaintance · 2 friend · 3 close friend · 4 kindred spirit */
export type Level = 0 | 1 | 2 | 3 | 4;

/** Declarative, board-only objective specs (evaluated in objectives.ts). */
export type Spec =
  | { kind: 'touching'; type: BuildingType; near: BuildingType[]; min: number }   // ≥min `type` each touching one of `near`
  | { kind: 'hub'; type: BuildingType; near: BuildingType[]; min: number }        // one `type` touching ≥min of `near`
  | { kind: 'touchesAll'; type: BuildingType; near: BuildingType[] }              // one `type` touching every one of `near`
  | { kind: 'variety'; type: BuildingType; min: number }                          // one `type` with ≥min distinct neighbour types
  | { kind: 'row'; type: BuildingType; min: number }                              // a row holding ≥min `type`
  | { kind: 'rowVariety'; min: number }                                           // a row holding ≥min distinct types
  | { kind: 'group'; type: BuildingType; min: number }                            // connected group of ≥min `type`
  | { kind: 'scoring'; type: BuildingType; atLeast: number; min: number }         // ≥min `type` each scoring ≥atLeast
  | { kind: 'points'; types?: BuildingType[]; min: number }                       // points from types (or whole town)
  | { kind: 'apart'; a: BuildingType; b: BuildingType }                           // no a touches b (checked at the end)
  | { kind: 'wellDoubles'; targets: BuildingType[] }                              // a Well doubles one of targets
  | { kind: 'wellBonus'; min: number }                                            // a single Well adds ≥min
  | { kind: 'corner'; type: BuildingType }
  | { kind: 'edge'; type: BuildingType }
  | { kind: 'allTypesScore' }                                                     // every type on the board earns > 0
  | { kind: 'allOf'; parts: Objective[] }
  | { kind: 'anyOf'; parts: Objective[] };

export interface Objective {
  id: string;
  /** Short player-facing goal, e.g. "A Market touching 3 Houses". */
  label: string;
  /** Optional story framing shown under the label. */
  hint?: string;
  spec: Spec;
  /** Relationship points earned the first time this is completed. */
  pleases?: Partial<Record<CharacterId, number>>;
  /** Spoken the first time it completes during play. */
  doneLine?: Line;
}

export interface Line {
  who: CharacterId;
  text: string;
  /** Alternative text by the speaker's relationship level (highest matching level ≤ current wins). */
  byLevel?: Partial<Record<Level, string>>;
}

export type Trigger =
  | { on: 'turn'; n: number }
  | { on: 'objective'; id: string }
  | { on: 'pattern'; spec: Spec };

export interface StoryEvent {
  id: string;
  trigger: Trigger;
  line: Line;
}

export interface Character {
  id: CharacterId;
  name: string;
  role: string;
  /** Art direction for the portrait (also used by the in-game SVG). */
  illustration: string;
  personality: string;
  bio: string;
  goal: string;
  favourites: BuildingType[];
  /** Greeting / notebook line per relationship level. */
  greetings: Record<Level, string>;
  /** Recurring = one of the four main characters. */
  recurring: boolean;
}

export interface Chapter {
  id: ChapterId;
  number: number;
  town: string;
  title: string;
  featured: CharacterId;
  /** Fixed deck: the same story map every time (objectives proven feasible on it). */
  seed: string;
  letter: string[];        // Elias's introduction letter
  background: string;      // the town, briefly
  intro: Line[];           // the featured character speaks
  mission: Objective;
  secondary: [Objective, Objective];
  request: Objective & { from: CharacterId };
  milestones: StoryEvent[]; // ≤ 3
  reactions: StoryEvent[];  // significant neighbourhood combinations
  endings: {
    restored: string;      // main mission complete
    recovering: string;    // not yet
    identity: Record<Identity, string>; // featured character's reaction to the town's identity
    request: string;       // when the personal request was met
    postscript: string;    // Elias, after the chapter
  };
  fragment: FragmentId;
}

export interface Fragment {
  id: FragmentId;
  title: string;
  object: string;   // what it physically is
  text: string;     // what it says / shows
  clue: string;     // what Elias makes of it
}
