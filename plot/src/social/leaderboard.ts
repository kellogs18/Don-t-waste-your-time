/**
 * FUTURE EXTENSION POINT — connected leaderboards.
 *
 * Version 1 is backend-free, so there is deliberately no provider and the UI
 * shows no leaderboard at all (no empty or fake boards). A future connected
 * version can implement this interface and assign `leaderboardProvider`;
 * screens should check for null before rendering anything leaderboard-related.
 */
export interface LeaderboardEntry {
  displayName: string;
  score: number;
}

export interface LeaderboardProvider {
  submitDaily(date: string, score: number, gameVersion: number): Promise<void>;
  topDaily(date: string, limit: number): Promise<LeaderboardEntry[]>;
}

export const leaderboardProvider: LeaderboardProvider | null = null;
