import "server-only";
import { mistralEnv } from "@/lib/env";
import { mistralUsage, sumUsage, ZERO_USAGE } from "@/lib/cost";
import {
  IDENTIFY_PROMPT,
  mistralJsonSchema,
  parseIdentification,
  type Identification,
} from "@/lib/identify/schema";
import type { IdentifyResult, PhotoInput } from "@/lib/identify/types";

// Raw fetch against Mistral's chat completions API (no SDK).
// Docs: docs.mistral.ai/inference/conversations/vision and
//       docs.mistral.ai/inference/conversations/structured-output/custom
const ENDPOINT = "https://api.mistral.ai/v1/chat/completions";
const TIMEOUT_MS = 45_000;

type MistralResponse = {
  choices?: { message?: { content?: string | { type: string; text?: string }[] } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
};

function contentText(res: MistralResponse): string | undefined {
  const c = res.choices?.[0]?.message?.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.map((p) => p.text ?? "").join("");
  return undefined;
}

export async function identifyWithMistral(photos: PhotoInput[]): Promise<IdentifyResult> {
  const env = mistralEnv();
  const started = Date.now();

  const body = {
    model: env.model,
    temperature: 0.2,
    messages: [
      {
        role: "user",
        content: [
          ...photos.map((p) => ({ type: "image_url", image_url: `data:${p.mimeType};base64,${p.base64}` })),
          { type: "text", text: IDENTIFY_PROMPT },
        ],
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: { name: "identification", schema: mistralJsonSchema, strict: true },
    },
  };

  let usage = ZERO_USAGE;
  let identification: Identification | null = null;
  let attempts = 0;

  // One initial call + one retry on invalid JSON / schema mismatch. HTTP errors throw.
  while (attempts < 2 && !identification) {
    attempts++;
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${env.apiKey}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 500);
      throw new Error(`Mistral HTTP ${res.status}: ${detail}`);
    }
    const json = (await res.json()) as MistralResponse;
    usage = sumUsage(usage, mistralUsage(json.usage));
    identification = parseIdentification(contentText(json));
  }

  return { provider: "mistral", model: env.model, identification, usage, attempts, latencyMs: Date.now() - started };
}
