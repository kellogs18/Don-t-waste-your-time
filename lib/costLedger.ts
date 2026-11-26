import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Every paid API call is recorded here, including retries and failed parses,
// so the monthly kill switch sees real spend, not just successful scans.

export async function monthCostEur(): Promise<number> {
  const { data, error } = await supabaseAdmin().rpc("month_cost_eur");
  if (error) throw new Error(`cost ledger read failed: ${error.message}`);
  return Number(data ?? 0);
}

export async function recordCost(entry: {
  service: "gemini" | "mistral" | "ebay";
  estCostEur: number;
  tokensIn?: number;
  tokensOut?: number;
  latencyMs?: number;
  meta?: Record<string, unknown>;
}): Promise<void> {
  const { error } = await supabaseAdmin().from("cost_ledger").insert({
    service: entry.service,
    est_cost_eur: entry.estCostEur,
    tokens_in: entry.tokensIn ?? null,
    tokens_out: entry.tokensOut ?? null,
    latency_ms: entry.latencyMs ?? null,
    meta: entry.meta ?? null,
  });
  if (error) console.error("cost ledger insert failed", error.message);
}
