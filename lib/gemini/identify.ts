import "server-only";
import { GoogleGenAI, type ThinkingLevel } from "@google/genai";
import { geminiEnv } from "@/lib/env";
import { sumUsage, type GeminiUsage } from "@/lib/cost";
import {
  IDENTIFY_PROMPT,
  identificationJsonSchema,
  parseIdentification,
  type Identification,
} from "@/lib/gemini/schema";

export type PhotoInput = { mimeType: string; base64: string };

export type IdentifyResult = {
  identification: Identification | null; // null = still invalid after retry
  usage: GeminiUsage;
  attempts: number;
  latencyMs: number;
};

const ZERO: GeminiUsage = { promptTokens: 0, outputTokens: 0, thoughtsTokens: 0 };

export async function identifyItem(photos: PhotoInput[]): Promise<IdentifyResult> {
  const env = geminiEnv();
  const ai = new GoogleGenAI({ apiKey: env.apiKey });
  const started = Date.now();

  const contents = [
    {
      role: "user",
      parts: [
        ...photos.map((p) => ({ inlineData: { mimeType: p.mimeType, data: p.base64 } })),
        { text: IDENTIFY_PROMPT },
      ],
    },
  ];

  let usage = ZERO;
  let identification: Identification | null = null;
  let attempts = 0;

  // One initial call + one retry on invalid JSON / schema mismatch.
  while (attempts < 2 && !identification) {
    attempts++;
    const res = await ai.models.generateContent({
      model: env.model,
      contents,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: identificationJsonSchema,
        temperature: 0.2,
        ...(env.thinkingLevel
          ? { thinkingConfig: { thinkingLevel: env.thinkingLevel as ThinkingLevel } }
          : {}),
      },
    });
    const m = res.usageMetadata;
    usage = sumUsage(usage, {
      promptTokens: m?.promptTokenCount ?? 0,
      outputTokens: m?.candidatesTokenCount ?? 0,
      thoughtsTokens: m?.thoughtsTokenCount ?? 0,
    });
    identification = parseIdentification(res.text);
  }

  return { identification, usage, attempts, latencyMs: Date.now() - started };
}
