import type { MatchRecord } from '../engine/match';

/**
 * FUTURE EXTENSION POINT: the online release.
 *
 * Everything below needs a server, so in this offline build every provider
 * is null and the UI says plainly that these features need online play. No
 * fake opponents are presented as people, and no invented community numbers
 * are shown. A connected build implements these interfaces; the ranked match
 * record and `validateMatch` (src/engine/match.ts) are already server-ready.
 */
export interface AuthProvider { signIn(): Promise<{ playerId: string; displayName: string }>; signOut(): Promise<void> }
export interface CloudSave { push(namespaces: Record<string, unknown>): Promise<void>; pull(): Promise<Record<string, unknown>> }
export interface Matchmaking {
  /** Server picks the scenario and an opponent in your trophy range. */
  findMatch(trophies: number): Promise<{ matchId: string; deckSeed: string; scenarioId: string; opponent: { displayName: string; trophies: number } }>;
  /** Server replays the record with validateMatch and returns the authoritative result. */
  submit(record: MatchRecord): Promise<{ status: 'valid' | 'invalid'; trophiesDelta: number; opponentScore?: number }>;
}
export interface Communities {
  mine(): Promise<{ id: string; name: string; members: number } | null>;
  sharedProject(): Promise<{ name: string; goal: number; progress: number } | null>;
  contribute(points: number): Promise<void>;
}
export interface Friends { list(): Promise<{ id: string; displayName: string }[]> }

export const online = {
  auth: null as AuthProvider | null,
  cloud: null as CloudSave | null,
  matchmaking: null as Matchmaking | null,
  communities: null as Communities | null,
  friends: null as Friends | null,
};

export const ONLINE_FEATURES = [
  { name: 'Ranked duels against real players', note: 'Offline duels use clearly labelled computer rivals.' },
  { name: 'Server-validated results and leaderboards', note: 'Results are checked on this device today; the same check is ready to run on a server.' },
  { name: 'Accounts and cloud saves', note: 'Your progress lives in this browser only for now.' },
  { name: 'Friends list, communities and shared construction projects', note: 'Friend challenges and village visits already work through links.' },
];
