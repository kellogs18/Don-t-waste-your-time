import type { GameState } from '../engine/game';
import type { ChallengePayload } from '../social/challenge';
import type { FinishOutcome, Slot } from '../storage/persist';
import type { ChapterId } from '../story/types';
import { cascade } from './motion';

/** Screen registry: screens register themselves here, which avoids import cycles. */
export const nav = {
  home: (): void => undefined,
  play: (_slot: Slot, _s: GameState): void => undefined,
  end: (_s: GameState, _o: FinishOutcome | null): void => undefined,
  results: (): void => undefined,
  gallery: (): void => undefined,
  collection: (): void => undefined,
  challengeIntro: (_p: ChallengePayload): void => undefined,
  challengeFriend: (): void => undefined,
  sendChallenge: (_seed: string, _score?: number): void => undefined,
  rules: (): void => undefined,
  settings: (): void => undefined,
  startFree: (_seed?: string): void => undefined,
  startDaily: (): void => undefined,
  startReplay: (_date?: string): void => undefined,
  startChallenge: (_p: ChallengePayload): void => undefined,
  // story campaign
  valley: (): void => undefined,
  chapterIntro: (_id: ChapterId): void => undefined,
  chapterEnd: (_s: GameState, _o: FinishOutcome | null): void => undefined,
  startChapter: (_id: ChapterId): void => undefined,
  notebook: (): void => undefined,
  finale: (): void => undefined,
  // Plot 2.0 destinations
  village: (): void => undefined,
  cards: (): void => undefined,
  community: (): void => undefined,
  rankedLobby: (): void => undefined,
  battleReport: (_matchId: string, _o: FinishOutcome | null): void => undefined,
  startWeekly: (): void => undefined,
  visit: (_payload: string): void => undefined,
};

const root = () => document.getElementById('app')!;
let current = '';

export function show(el: HTMLElement, name: string) {
  // Entrances play when arriving at a screen, never when the same screen re-renders.
  if (name === current) el.classList.add('no-enter');
  else cascade(el);
  current = name;
  // A new screen never sits under a stale dialog.
  document.querySelectorAll('.modal-backdrop').forEach((m) => m.remove());
  root().replaceChildren(el);
  window.scrollTo(0, 0);
  const heading = el.querySelector<HTMLElement>('h1');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
}

export const currentScreen = () => current;
