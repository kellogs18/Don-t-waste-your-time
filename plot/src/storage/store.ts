/**
 * Namespaced localStorage wrapper that never throws (private mode, quota,
 * disabled storage). Keys look like "plot.v1.<namespace>". If localStorage is
 * unavailable we fall back to memory for the session.
 */
export const PREFIX = 'plot.v1.';

export interface Backend {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
  keys(): string[];
}

function memoryBackend(): Backend {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
    keys: () => [...m.keys()],
  };
}

function localBackend(): Backend | null {
  try {
    const s = globalThis.localStorage;
    if (!s) return null;
    s.setItem(PREFIX + '__probe', '1');
    s.removeItem(PREFIX + '__probe');
    return {
      getItem: (k) => s.getItem(k),
      setItem: (k, v) => s.setItem(k, v),
      removeItem: (k) => s.removeItem(k),
      keys: () => Array.from({ length: s.length }, (_, i) => s.key(i)!).filter(Boolean),
    };
  } catch {
    return null;
  }
}

let backend: Backend = localBackend() ?? memoryBackend();

/** Tests only. */
export function setBackend(b: Backend | null) {
  backend = b ?? memoryBackend();
}
export { memoryBackend };

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = backend.getItem(PREFIX + key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/** Returns false if the write failed (usually quota). */
export function save(key: string, value: unknown): boolean {
  try {
    backend.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function remove(key: string): void {
  try { backend.removeItem(PREFIX + key); } catch { /* ignore */ }
}

/** Remove every Plot key (reset all local data). */
export function clearAll(): void {
  for (const k of backend.keys()) if (k.startsWith(PREFIX)) { try { backend.removeItem(k); } catch { /* ignore */ } }
}
