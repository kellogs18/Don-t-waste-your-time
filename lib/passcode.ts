// Temporary passcode gate (M1–M3). Delete this file and proxy.ts gating in M4.
// The cookie stores a SHA-256 of the passcode, never the passcode itself.

export const GATE_COOKIE = "fop_gate";
export const GATE_MAX_AGE_S = 60 * 60 * 24 * 60; // 60 days

export async function gateToken(passcode: string): Promise<string> {
  const bytes = new TextEncoder().encode(`flip-ou-pas:${passcode}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
