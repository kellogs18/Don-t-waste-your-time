import type { TokenUsage } from "@/lib/cost";
import type { Identification } from "@/lib/identify/schema";

export const PROVIDERS = ["gemini", "mistral"] as const;
export type Provider = (typeof PROVIDERS)[number];

export function isProvider(v: unknown): v is Provider {
  return typeof v === "string" && (PROVIDERS as readonly string[]).includes(v);
}

export type PhotoInput = { mimeType: string; base64: string };

export type IdentifyResult = {
  provider: Provider;
  model: string;
  identification: Identification | null; // null = still invalid after retry
  usage: TokenUsage; // summed over all attempts
  attempts: number;
  latencyMs: number;
};
