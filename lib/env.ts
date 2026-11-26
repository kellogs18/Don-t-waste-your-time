import "server-only";
import type { GeminiPrices } from "@/lib/cost";

// Server env access. Missing values throw so routes fail closed.

function required(name: string): string {
  const v = process.env[name];
  if (!v || !v.trim()) throw new Error(`Missing env var: ${name}`);
  return v.trim();
}

function requiredNumber(name: string): number {
  const n = Number(required(name));
  if (!Number.isFinite(n) || n <= 0) throw new Error(`Env var ${name} must be a positive number`);
  return n;
}

export function geminiEnv() {
  return {
    apiKey: required("GEMINI_API_KEY"),
    model: required("GEMINI_MODEL"),
    thinkingLevel: process.env.GEMINI_THINKING_LEVEL?.trim() || undefined,
  };
}

export function geminiPrices(): GeminiPrices {
  return {
    inputUsdPerMTok: requiredNumber("GEMINI_PRICE_INPUT_USD_PER_MTOK"),
    outputUsdPerMTok: requiredNumber("GEMINI_PRICE_OUTPUT_USD_PER_MTOK"),
    usdToEur: requiredNumber("USD_TO_EUR"),
  };
}

export function supabaseServiceEnv() {
  return {
    url: required("NEXT_PUBLIC_SUPABASE_URL"),
    serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
  };
}
