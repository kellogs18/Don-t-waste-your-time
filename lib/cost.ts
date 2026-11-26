// Pure cost maths. Prices come from env (see lib/env.ts); nothing is hardcoded.

/** Provider-neutral token usage. Thinking/reasoning tokens belong in outputTokens. */
export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
};

export type TokenPrices = {
  inputUsdPerMTok: number;
  outputUsdPerMTok: number;
  usdToEur: number;
};

export const ZERO_USAGE: TokenUsage = { inputTokens: 0, outputTokens: 0 };

export function tokenCostEur(usage: TokenUsage, prices: TokenPrices): number {
  const inputUsd = (usage.inputTokens / 1_000_000) * prices.inputUsdPerMTok;
  const outputUsd = (usage.outputTokens / 1_000_000) * prices.outputUsdPerMTok;
  return (inputUsd + outputUsd) * prices.usdToEur;
}

export function sumUsage(a: TokenUsage, b: TokenUsage): TokenUsage {
  return {
    inputTokens: a.inputTokens + b.inputTokens,
    outputTokens: a.outputTokens + b.outputTokens,
  };
}

/** Gemini bills thinking tokens at the output rate. */
export function geminiUsage(meta: {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  thoughtsTokenCount?: number;
} | undefined): TokenUsage {
  return {
    inputTokens: meta?.promptTokenCount ?? 0,
    outputTokens: (meta?.candidatesTokenCount ?? 0) + (meta?.thoughtsTokenCount ?? 0),
  };
}

export function mistralUsage(usage: { prompt_tokens?: number; completion_tokens?: number } | undefined): TokenUsage {
  return {
    inputTokens: usage?.prompt_tokens ?? 0,
    outputTokens: usage?.completion_tokens ?? 0,
  };
}

export function isOverCap(monthTotalEur: number, capEur: number): boolean {
  return monthTotalEur >= capEur;
}
