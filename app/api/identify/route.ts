import { NextResponse } from "next/server";
import { appConfig } from "@/config/app";
import { geminiCostEur, isOverCap } from "@/lib/cost";
import { recordCost, monthCostEur } from "@/lib/costLedger";
import { geminiPrices } from "@/lib/env";
import { identifyItem, type PhotoInput } from "@/lib/gemini/identify";

export const maxDuration = 60;

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

function fail(status: number, error: string, message: string) {
  return NextResponse.json({ error, message }, { status });
}

export async function POST(request: Request) {
  const started = Date.now();

  // 1. Config must be complete, otherwise cost tracking would be wrong.
  let prices;
  try {
    prices = geminiPrices();
  } catch (e) {
    console.error(e);
    return fail(500, "config_missing", "Configuration des prix Gemini manquante.");
  }

  // 2. Monthly kill switch. Fails closed if the ledger is unreachable.
  try {
    const spent = await monthCostEur();
    if (isOverCap(spent, appConfig.costs.monthlyCapEur)) {
      return fail(503, "monthly_cap", "Plafond mensuel de coût atteint. Service en pause.");
    }
  } catch (e) {
    console.error(e);
    return fail(503, "ledger_unavailable", "Service momentanément indisponible.");
  }

  // 3. Parse and check photos.
  const form = await request.formData().catch(() => null);
  if (!form) return fail(400, "bad_request", "Requête invalide.");
  const files = form.getAll("photos").filter((f): f is File => f instanceof File);
  if (files.length < 1 || files.length > appConfig.photos.maxCount) {
    return fail(400, "bad_photo_count", `Ajoute entre 1 et ${appConfig.photos.maxCount} photos.`);
  }
  const photos: PhotoInput[] = [];
  for (const f of files) {
    if (!ALLOWED_MIME.has(f.type)) return fail(400, "bad_type", "Format de photo non supporté.");
    if (f.size > appConfig.photos.maxBytesPerPhoto) return fail(413, "too_big", "Photo trop lourde.");
    photos.push({ mimeType: f.type, base64: Buffer.from(await f.arrayBuffer()).toString("base64") });
  }

  // 4. Call Gemini (with one retry inside identifyItem).
  let result;
  try {
    result = await identifyItem(photos);
  } catch (e) {
    console.error("gemini error", e);
    return fail(502, "gemini_error", "L'identification a échoué. Réessaie.");
  }

  const costEur = geminiCostEur(result.usage, prices);
  await recordCost({
    service: "gemini",
    estCostEur: costEur,
    tokensIn: result.usage.promptTokens,
    tokensOut: result.usage.outputTokens + result.usage.thoughtsTokens,
    latencyMs: result.latencyMs,
    meta: { attempts: result.attempts, photos: photos.length, valid: !!result.identification },
  });

  if (!result.identification) {
    return fail(422, "invalid_output", "Identification impossible. Saisis l'article à la main.");
  }

  return NextResponse.json({
    identification: result.identification,
    lowConfidence:
      result.identification.confidence_0_1 < appConfig.identification.lowConfidenceThreshold,
    meta: {
      attempts: result.attempts,
      latencyMsGemini: result.latencyMs,
      latencyMsTotal: Date.now() - started,
      estCostEur: costEur,
    },
  });
}
