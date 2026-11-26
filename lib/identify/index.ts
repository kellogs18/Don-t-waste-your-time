import "server-only";
import { identifyWithGemini } from "@/lib/identify/gemini";
import { identifyWithMistral } from "@/lib/identify/mistral";
import type { IdentifyResult, PhotoInput, Provider } from "@/lib/identify/types";

export function identifyItem(provider: Provider, photos: PhotoInput[]): Promise<IdentifyResult> {
  return provider === "gemini" ? identifyWithGemini(photos) : identifyWithMistral(photos);
}
