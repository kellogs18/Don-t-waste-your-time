import { ACHIEVEMENTS } from './achievements';
import { CATALOG } from './catalog';

/**
 * Where ownership of a cosmetic comes from. Version 1 has exactly two sources:
 * everything marked free, and achievement rewards. A future connected version
 * could add a source backed by a payment provider's verified receipts; it
 * would implement this same interface. There is deliberately no such source,
 * no payment API and no purchase UI in Version 1.
 */
export interface EntitlementSource {
  readonly id: 'free' | 'achievement';
  owned(): Set<string>;
}

export const freeSource: EntitlementSource = {
  id: 'free',
  owned: () => new Set(CATALOG.filter((c) => c.free).map((c) => c.id)),
};

export function achievementSource(earned: Record<string, string>): EntitlementSource {
  return {
    id: 'achievement',
    owned: () => new Set(ACHIEVEMENTS.filter((a) => a.id in earned).map((a) => a.reward)),
  };
}

export function ownedSet(sources: EntitlementSource[]): Set<string> {
  const out = new Set<string>();
  for (const s of sources) for (const id of s.owned()) out.add(id);
  return out;
}

/** Which achievement unlocks a cosmetic (for "how to unlock" hints). */
export function unlockHint(cosmeticId: string): string | null {
  const a = ACHIEVEMENTS.find((x) => x.reward === cosmeticId);
  return a ? a.description : null;
}
