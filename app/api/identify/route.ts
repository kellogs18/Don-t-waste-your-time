import { NextResponse } from "next/server";
import { appConfig } from "@/config/app";
import { isOverCap, tokenCostEur } from "@/lib/cost";
import { recordCost, monthCostEur } from "@/lib/costLedger";
import { identifyProvider, providerPrices } from "@/lib/env";
import { identifyItem } from "@/lib/identify";
import { isProvider, type PhotoInput, type Provider } from "@/lib/identify/types";

export const maxDuration = 60;

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

function fail(status: number, error: string, message: string) {
  return NextResponse.json({ error, message }, { status });
}

/** Provider from env; dev-only override header for scripts/compare-identify.ts. */
function resolveProvider(request: Request): Provider {
  const override = request.headers.get("x-identify-provider");
  if (process.env.NODE_ENV !== "production" && isProvider(override)) return override;
  return identifyProvider();
}

export async function POST(request: Request) {
  const started = Date.now();

  // 1. Config must be complete, otherwise cost tracking would be wrong.
  let provider: Provider;
  let prices;
  try {
    provider = resolveProvider(request);
    prices = providerPrices(provider);
  } catch (e) {
    console.error(e);
    return fail(500, "config_missing", "Configuration du fournisseur d'identification manquante.");
  }

  // 2. Monthly kill switch (all providers combined). Fails closed if the ledger is unreachable.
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

  // 4. Call the provider (one retry on invalid output happens inside).
  let result;
  try {
    result = await identifyItem(provider, photos);
  } catch (e) {
    console.error(`${provider} error`, e);
    return fail(502, "provider_error", "L'identification a échoué. Réessaie.");
  }

  const costEur = tokenCostEur(result.usage, prices);
  await recordCost({
    service: provider,
    estCostEur: costEur,
    tokensIn: result.usage.inputTokens,
    tokensOut: result.usage.outputTokens,
    latencyMs: result.latencyMs,
    meta: { model: result.model, attempts: result.attempts, photos: photos.length, valid: !!result.identification },
  });

  const meta = {
    provider,
    model: result.model,
    attempts: result.attempts,
    latencyMsProvider: result.latencyMs,
    latencyMsTotal: Date.now() - started,
    estCostEur: costEur,
  };

  if (!result.identification) {
    return NextResponse.json(
      { error: "invalid_output", message: "Identification impossible. Saisis l'article à la main.", meta },
      { status: 422 },
    );
  }

  return NextResponse.json({
    identification: result.identification,
    lowConfidence:
      result.identification.confidence_0_1 < appConfig.identification.lowConfidenceThreshold,
    meta,
  });
}
