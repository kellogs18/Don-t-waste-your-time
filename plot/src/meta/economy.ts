/**
 * Resources and every economy number in one place. Tests check the pacing
 * (how many battles a village takes) so changes here can't silently break it.
 * No energy, no timers, no premium currency: resources only come from playing.
 */
export const RESOURCES = ['coins', 'timber', 'stone', 'community'] as const;
export type Resource = (typeof RESOURCES)[number];
export type Wallet = Record<Resource, number>;
export type Cost = Partial<Wallet>;

export const RESOURCE_META: Record<Resource, { name: string; icon: string }> = {
  coins: { name: 'Coins', icon: '🪙' },
  timber: { name: 'Timber', icon: '🪵' },
  stone: { name: 'Stone', icon: '🪨' },
  community: { name: 'Community Points', icon: '💛' },
};

export const ECONOMY = {
  start: { coins: 100, timber: 30, stone: 10, community: 0 } as Wallet,
  rewards: {
    rankedWin: { coins: 40, timber: 12, stone: 6 } as Cost,
    rankedDraw: { coins: 25, timber: 8, stone: 4 } as Cost,
    rankedLoss: { coins: 15, timber: 5, stone: 2 } as Cost,
    /** Free play and replays: a little, so practice is never wasted. */
    casual: { coins: 10, timber: 3 } as Cost,
    dailyFirst: { coins: 60, timber: 15, stone: 10, community: 5 } as Cost,
    /** Every 7th consecutive daily. */
    dailyStreakWeek: { coins: 100, stone: 20, community: 10 } as Cost,
    friendChallenge: { coins: 20, community: 5 } as Cost,
    weeklyChallenge: { coins: 80, timber: 20, stone: 20, community: 20 } as Cost,
    chapterFirst: { coins: 120, timber: 40, stone: 25, community: 10 } as Cost,
    chapterRestoredFirst: { coins: 60, stone: 15, community: 10 } as Cost,
  },
  /** Season-end reward by the highest league reached that season (index 0–6). */
  seasonByLeague: [
    { coins: 50 }, { coins: 100, timber: 20 }, { coins: 150, timber: 30, stone: 15 }, { coins: 220, timber: 45, stone: 25 },
    { coins: 300, timber: 60, stone: 40, community: 10 }, { coins: 400, timber: 80, stone: 60, community: 20 }, { coins: 500, timber: 100, stone: 80, community: 30 },
  ] as Cost[],
  /** Crafting a locked card at the Workshop. Each Workshop level takes 15% off. */
  craft: { timber: 90, stone: 50 } as Cost,
  craftDiscountPerLevel: 0.15,
} as const;

export const emptyWallet = (): Wallet => ({ coins: 0, timber: 0, stone: 0, community: 0 });

export function add(w: Wallet, c: Cost): Wallet {
  const out = { ...w };
  for (const r of RESOURCES) out[r] = Math.max(0, out[r] + Math.floor(c[r] ?? 0));
  return out;
}
export const canAfford = (w: Wallet, c: Cost) => RESOURCES.every((r) => w[r] >= (c[r] ?? 0));
export function spend(w: Wallet, c: Cost): Wallet {
  if (!canAfford(w, c)) throw new Error('Not enough resources');
  const out = { ...w };
  for (const r of RESOURCES) out[r] -= c[r] ?? 0;
  return out;
}
export function sum(...cs: Cost[]): Cost {
  const out: Cost = {};
  for (const c of cs) for (const r of RESOURCES) if (c[r]) out[r] = (out[r] ?? 0) + c[r]!;
  return out;
}
export function scale(c: Cost, k: number): Cost {
  const out: Cost = {};
  for (const r of RESOURCES) if (c[r]) out[r] = Math.round(c[r]! * k);
  return out;
}
export function sanitizeWallet(raw: unknown): Wallet {
  const w = emptyWallet();
  if (raw && typeof raw === 'object') for (const r of RESOURCES) {
    const v = (raw as Record<string, unknown>)[r];
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) w[r] = Math.floor(Math.min(v, 1e9));
  }
  return w;
}
export const costText = (c: Cost) => RESOURCES.filter((r) => c[r]).map((r) => `${RESOURCE_META[r].icon} ${c[r]}`).join('  ');
