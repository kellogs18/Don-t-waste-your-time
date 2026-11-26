// Dev-only: run a folder of test photos through both identification providers
// and write a CSV. Goes through the real /api/identify route of a LOCAL dev
// server, so validation, retry, cost estimation and ledger logging are identical
// to production.
//
// Usage:
//   npm run dev                                   # in another terminal
//   node scripts/compare-identify.ts <folder> [--out results.csv] [--base http://localhost:3000]
//
// Folder layout:
//   <folder>/item1.jpg                 -> one item, one photo
//   <folder>/item2/{a.jpg,b.jpg,c.jpg} -> one item, up to 3 photos (sorted by name)
// Photos must already be <= 1024 px on the longest edge (what the app sends).
// macOS:  sips -s format jpeg -Z 1024 *.HEIC *.jpg --out resized/
//
// Plain Node (built-in type stripping, Node >= 22.18). No project imports, no deps.

import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { basename, extname, join } from "node:path";

const PROVIDERS = ["gemini", "mistral"];
const IMAGE_EXT: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const MAX_EDGE = 1024;
const MAX_BYTES = 1_500_000;
const MAX_PHOTOS = 3;

type Item = { name: string; files: string[] };

function arg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i > -1 ? process.argv[i + 1] : undefined;
}

function readPasscode(): string {
  if (process.env.APP_PASSCODE) return process.env.APP_PASSCODE;
  if (existsSync(".env.local")) {
    const line = readFileSync(".env.local", "utf8").split("\n").find((l) => l.startsWith("APP_PASSCODE="));
    if (line) return line.slice("APP_PASSCODE=".length).trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("APP_PASSCODE not found in env or .env.local");
}

function isImage(path: string): boolean {
  return extname(path).toLowerCase() in IMAGE_EXT;
}

function listItems(folder: string): Item[] {
  const items: Item[] = [];
  for (const entry of readdirSync(folder).sort()) {
    if (entry.startsWith(".")) continue;
    const full = join(folder, entry);
    if (statSync(full).isDirectory()) {
      const files = readdirSync(full).sort().filter(isImage).map((f) => join(full, f));
      if (files.length) items.push({ name: entry, files });
    } else if (isImage(full)) {
      items.push({ name: entry, files: [full] });
    }
  }
  return items;
}

/** Longest edge in px for JPEG/PNG; null if unknown (webp or unparsable). */
function longestEdge(buf: Buffer, mime: string): number | null {
  if (mime === "image/png" && buf.length > 24) return Math.max(buf.readUInt32BE(16), buf.readUInt32BE(20));
  if (mime === "image/jpeg") {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) return null;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      // SOF0..SOF15 except DHT(C4), JPG(C8), DAC(CC)
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return Math.max(buf.readUInt16BE(i + 5), buf.readUInt16BE(i + 7));
      }
      i += 2 + len;
    }
  }
  return null;
}

function checkPhotos(item: Item): string | null {
  if (item.files.length > MAX_PHOTOS) return `more than ${MAX_PHOTOS} photos`;
  for (const f of item.files) {
    const buf = readFileSync(f);
    const mime = IMAGE_EXT[extname(f).toLowerCase()];
    if (buf.length > MAX_BYTES) return `${basename(f)} > ${MAX_BYTES} bytes, resize first`;
    const edge = longestEdge(buf, mime);
    if (edge !== null && edge > MAX_EDGE) return `${basename(f)} is ${edge}px, resize to <= ${MAX_EDGE}px first`;
  }
  return null;
}

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function unlock(base: string): Promise<string> {
  const res = await fetch(`${base}/api/unlock`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code: readPasscode() }),
  });
  if (!res.ok) throw new Error(`unlock failed: HTTP ${res.status}`);
  const cookie = res.headers.get("set-cookie");
  if (!cookie) throw new Error("unlock returned no cookie");
  return cookie.split(";")[0];
}

async function main() {
  const folder = process.argv[2];
  if (!folder || folder.startsWith("--")) {
    console.error("Usage: node scripts/compare-identify.ts <folder> [--out results.csv] [--base http://localhost:3000]");
    process.exit(1);
  }
  const base = arg("--base") ?? "http://localhost:3000";
  const out = arg("--out") ?? `compare-${new Date().toISOString().replace(/[:.]/g, "-")}.csv`;

  const items = listItems(folder);
  if (!items.length) throw new Error(`no images found in ${folder}`);
  const cookie = await unlock(base);

  const header = ["file", "provider", "brand", "model_or_line", "size", "confidence", "latency_ms", "cost_eur", "item_type", "attempts", "error"];
  const rows: string[] = [header.join(",")];

  for (const item of items) {
    const problem = checkPhotos(item);
    for (const provider of PROVIDERS) {
      let row: unknown[];
      if (problem) {
        row = [item.name, provider, "", "", "", "", "", "", "", "", problem];
      } else {
        const form = new FormData();
        for (const f of item.files) {
          const mime = IMAGE_EXT[extname(f).toLowerCase()];
          form.append("photos", new Blob([readFileSync(f)], { type: mime }), basename(f));
        }
        const res = await fetch(`${base}/api/identify`, {
          method: "POST",
          headers: { cookie, "x-identify-provider": provider },
          body: form,
        });
        const data = await res.json().catch(() => ({}));
        const id = data.identification ?? {};
        const meta = data.meta ?? {};
        if (meta.provider && meta.provider !== provider) {
          throw new Error(`server ignored provider override (got ${meta.provider}). Run against "npm run dev", not a production build.`);
        }
        row = [
          item.name,
          provider,
          id.brand,
          id.model_or_line,
          id.size_if_visible,
          id.confidence_0_1,
          meta.latencyMsProvider,
          typeof meta.estCostEur === "number" ? meta.estCostEur.toFixed(6) : "",
          id.item_type,
          meta.attempts,
          res.ok ? "" : `${res.status} ${data.error ?? ""}`.trim(),
        ];
      }
      rows.push(row.map(csvCell).join(","));
      console.log(`${item.name} · ${provider} · ${row[10] || "ok"}`);
    }
  }

  writeFileSync(out, rows.join("\n") + "\n");
  console.log(`\nWrote ${rows.length - 1} rows to ${out}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
