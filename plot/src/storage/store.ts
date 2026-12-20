/** localStorage wrapper that never throws (private mode, quota, disabled storage). */
const memory = new Map<string, string>();
const PREFIX = 'plot.v1.';

function ls(): Storage | null {
  try {
    const s = globalThis.localStorage;
    const k = PREFIX + '__probe';
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch {
    return null;
  }
}
const storage = ls();

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = storage ? storage.getItem(PREFIX + key) : memory.get(PREFIX + key) ?? null;
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  const raw = JSON.stringify(value);
  try {
    if (storage) storage.setItem(PREFIX + key, raw);
    else memory.set(PREFIX + key, raw);
  } catch {
    memory.set(PREFIX + key, raw);
  }
}

export function remove(key: string): void {
  try { storage?.removeItem(PREFIX + key); } catch { /* ignore */ }
  memory.delete(PREFIX + key);
}
