import { describe, expect, it } from "vitest";
import { geminiCostEur, isOverCap, sumUsage } from "@/lib/cost";

// Prices here are arbitrary test fixtures, not real Gemini prices.
const prices = { inputUsdPerMTok: 1, outputUsdPerMTok: 4, usdToEur: 0.5 };

describe("geminiCostEur", () => {
  it("prices input and output per million tokens and converts to EUR", () => {
    const eur = geminiCostEur({ promptTokens: 1_000_000, outputTokens: 500_000, thoughtsTokens: 0 }, prices);
    // (1 * 1) + (0.5 * 4) = 3 USD -> 1.5 EUR
    expect(eur).toBeCloseTo(1.5, 10);
  });

  it("bills thinking tokens at the output rate", () => {
    const withThoughts = geminiCostEur({ promptTokens: 0, outputTokens: 100, thoughtsTokens: 900 }, prices);
    const allOutput = geminiCostEur({ promptTokens: 0, outputTokens: 1000, thoughtsTokens: 0 }, prices);
    expect(withThoughts).toBeCloseTo(allOutput, 12);
  });

  it("is zero for zero usage", () => {
    expect(geminiCostEur({ promptTokens: 0, outputTokens: 0, thoughtsTokens: 0 }, prices)).toBe(0);
  });
});

describe("sumUsage", () => {
  it("adds retry usage to the first attempt", () => {
    expect(
      sumUsage({ promptTokens: 10, outputTokens: 2, thoughtsTokens: 1 }, { promptTokens: 5, outputTokens: 3, thoughtsTokens: 0 }),
    ).toEqual({ promptTokens: 15, outputTokens: 5, thoughtsTokens: 1 });
  });
});

describe("isOverCap", () => {
  it("blocks at and above the cap", () => {
    expect(isOverCap(14.99, 15)).toBe(false);
    expect(isOverCap(15, 15)).toBe(true);
    expect(isOverCap(20, 15)).toBe(true);
  });
});
