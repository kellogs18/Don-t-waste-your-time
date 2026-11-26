import "server-only";
import type { TokenPrices } from "@/lib/cost";
import { isProvider, type Provider } from "@/lib/identify/types";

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

export function identifyProvider(): Provider {
  const v = (process.env.IDENTIFY_PROVIDER ?? "gemini").trim();
  if (!isProvider(v)) throw new Error(`IDENTIFY_PROVIDER must be gemini or mistral, got "${v}"`);
  return v;
}

export function geminiEnv() {
  return {
    apiKey: required("GEMINI_API_KEY"),
    model: required("GEMINI_MODEL"),
    thinkingLevel: process.env.GEMINI_THINKING_LEVEL?.trim() || undefined,
  };
}

export function mistralEnv() {
  return {
    apiKey: required("MISTRAL_API_KEY"),
    model: required("MISTRAL_MODEL"),
  };
}

export function providerPrices(provider: Provider): TokenPrices {
  const prefix = provider === "gemini" ? "GEMINI" : "MISTRAL";
  return {
    inputUsdPerMTok: requiredNumber(`${prefix}_PRICE_INPUT_USD_PER_MTOK`),
    outputUsdPerMTok: requiredNumber(`${prefix}_PRICE_OUTPUT_USD_PER_MTOK`),
    usdToEur: requiredNumber("USD_TO_EUR"),
  };
}

export function supabaseServiceEnv() {
  return {
    url: required("NEXT_PUBLIC_SUPABASE_URL"),
    serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
  };
}
