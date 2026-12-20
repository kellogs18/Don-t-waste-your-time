import type { Chapter, ChapterId } from '../types';
import { BELLWATER, MILLHAVEN, WILLOWBROOK } from './chapters-a';
import { IRONWOOD, MARKET_CROSS } from './chapters-b';
import { FERNHILL, OLD_STATION } from './chapters-c';

export { CHARACTERS, LEVEL_NAMES } from './characters';
export { FRAGMENTS, FRAGMENT_ORDER, VALLEY_NAME } from './fragments';
export { FINALE } from './finale';

export const CAMPAIGN_TITLE = 'The Valley That Forgot Its Name';
export const CAMPAIGN_TAGLINE = 'Every little town has a story';

export const CHAPTERS: Chapter[] = [WILLOWBROOK, MILLHAVEN, BELLWATER, IRONWOOD, MARKET_CROSS, FERNHILL, OLD_STATION];
export const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<ChapterId, Chapter>;
