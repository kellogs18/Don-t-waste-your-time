import "server-only";
import { GoogleGenAI, type ThinkingLevel } from "@google/genai";
import { geminiEnv } from "@/lib/env";
import { geminiUsage, sumUsage, ZERO_USAGE } from "@/lib/cost";
import {
  IDENTIFY_PROMPT,
  identificationJsonSchema,
  parseIdentification,
  type Identification,
} from "@/lib/identify/schema";
import type { IdentifyResult, PhotoInput } from "@/lib/identify/types";

export async function identifyWithGemini(photos: PhotoInput[]): Promise<IdentifyResult> {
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

  let usage = ZERO_USAGE;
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
    usage = sumUsage(usage, geminiUsage(res.usageMetadata));
    identification = parseIdentification(res.text);
  }

  return { provider: "gemini", model: env.model, identification, usage, attempts, latencyMs: Date.now() - started };
}
