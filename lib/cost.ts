// Pure cost maths. Prices come from env (see lib/env.ts); nothing is hardcoded.

export type GeminiUsage = {
  promptTokens: number;
  outputTokens: number; // candidates
  thoughtsTokens: number; // billed at the output rate
};

export type GeminiPrices = {
  inputUsdPerMTok: number;
  outputUsdPerMTok: number;
  usdToEur: number;
};

export function geminiCostEur(usage: GeminiUsage, prices: GeminiPrices): number {
  const inputUsd = (usage.promptTokens / 1_000_000) * prices.inputUsdPerMTok;
  const outputUsd =
    ((usage.outputTokens + usage.thoughtsTokens) / 1_000_000) * prices.outputUsdPerMTok;
  return (inputUsd + outputUsd) * prices.usdToEur;
}

export function sumUsage(a: GeminiUsage, b: GeminiUsage): GeminiUsage {
  return {
    promptTokens: a.promptTokens + b.promptTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    thoughtsTokens: a.thoughtsTokens + b.thoughtsTokens,
  };
}

export function isOverCap(monthTotalEur: number, capEur: number): boolean {
  return monthTotalEur >= capEur;
}
