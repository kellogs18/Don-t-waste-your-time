import { describe, expect, it } from "vitest";
import { geminiUsage, isOverCap, mistralUsage, sumUsage, tokenCostEur } from "@/lib/cost";

// Prices here are arbitrary test fixtures, not real provider prices.
const prices = { inputUsdPerMTok: 1, outputUsdPerMTok: 4, usdToEur: 0.5 };

describe("tokenCostEur", () => {
  it("prices input and output per million tokens and converts to EUR", () => {
    // (1 * 1) + (0.5 * 4) = 3 USD -> 1.5 EUR
    expect(tokenCostEur({ inputTokens: 1_000_000, outputTokens: 500_000 }, prices)).toBeCloseTo(1.5, 10);
  });

  it("is zero for zero usage", () => {
    expect(tokenCostEur({ inputTokens: 0, outputTokens: 0 }, prices)).toBe(0);
  });
});

describe("provider usage mapping", () => {
  it("Gemini: thinking tokens count as output", () => {
    expect(geminiUsage({ promptTokenCount: 800, candidatesTokenCount: 100, thoughtsTokenCount: 900 })).toEqual({
      inputTokens: 800,
      outputTokens: 1000,
    });
  });

  it("Gemini: missing metadata is zero, not NaN", () => {
    expect(geminiUsage(undefined)).toEqual({ inputTokens: 0, outputTokens: 0 });
  });

  it("Mistral: maps prompt/completion tokens", () => {
    expect(mistralUsage({ prompt_tokens: 1200, completion_tokens: 150 })).toEqual({ inputTokens: 1200, outputTokens: 150 });
    expect(mistralUsage(undefined)).toEqual({ inputTokens: 0, outputTokens: 0 });
  });
});

describe("sumUsage", () => {
  it("adds retry usage to the first attempt", () => {
    expect(sumUsage({ inputTokens: 10, outputTokens: 3 }, { inputTokens: 5, outputTokens: 3 })).toEqual({
      inputTokens: 15,
      outputTokens: 6,
    });
  });
});

describe("isOverCap", () => {
  it("blocks at and above the cap", () => {
    expect(isOverCap(14.99, 15)).toBe(false);
    expect(isOverCap(15, 15)).toBe(true);
    expect(isOverCap(20, 15)).toBe(true);
  });
});
