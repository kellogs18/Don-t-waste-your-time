/** Daily #1 is this UTC date. */
export const EPOCH = '2026-12-20';
const DAY_MS = 86_400_000;

export function utcDateKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/** Days since 1970-01-01 for a YYYY-MM-DD key (UTC, DST-proof). */
export function dayIndex(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

export function keyFromDayIndex(n: number): string {
  return new Date(n * DAY_MS).toISOString().slice(0, 10);
}

export function addDays(key: string, n: number): string {
  return keyFromDayIndex(dayIndex(key) + n);
}

export function dayNumber(key: string): number {
  return dayIndex(key) - dayIndex(EPOCH) + 1;
}

export function dailySeed(key: string): string {
  return 'daily:' + key;
}

export function msUntilNextDaily(now: Date = new Date()): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return next - now.getTime();
}

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
