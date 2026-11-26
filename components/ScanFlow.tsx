"use client";

import { useRef, useState } from "react";
import { appConfig, CONDITIONS, type ConditionId } from "@/config/app";
import { compressImage } from "@/lib/image/compress";
import type { Identification } from "@/lib/identify/schema";
import { IdentEditor } from "@/components/IdentEditor";

type Photo = { blob: Blob; previewUrl: string };

type IdentifyResponse = {
  identification: Identification;
  lowConfidence: boolean;
  meta: { provider: string; model: string; attempts: number; latencyMsProvider: number; latencyMsTotal: number; estCostEur: number };
};

export function ScanFlow() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [condition, setCondition] = useState<ConditionId | null>(null);
  const [askingPrice, setAskingPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IdentifyResponse | null>(null);
  const [ident, setIdent] = useState<Identification | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const max = appConfig.photos.maxCount;
  const canSubmit = photos.length > 0 && condition !== null && !busy;

  async function addFiles(list: FileList | null) {
    if (!list) return;
    setError(null);
    const room = max - photos.length;
    const picked = Array.from(list).slice(0, room);
    try {
      const compressed = await Promise.all(
        picked.map(async (f) => {
          const blob = await compressImage(f, appConfig.photos.maxEdgePx, appConfig.photos.jpegQuality);
          return { blob, previewUrl: URL.createObjectURL(blob) };
        }),
      );
      setPhotos((p) => [...p, ...compressed].slice(0, max));
    } catch {
      setError("Impossible de lire cette photo.");
    }
  }

  function removePhoto(i: number) {
    setPhotos((p) => {
      URL.revokeObjectURL(p[i].previewUrl);
      return p.filter((_, j) => j !== i);
    });
  }

  async function submit() {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    setResult(null);
    const form = new FormData();
    photos.forEach((p, i) => form.append("photos", p.blob, `photo-${i}.jpg`));
    form.append("condition", condition!);
    if (askingPrice) form.append("asking_price", askingPrice);
    try {
      const res = await fetch("/api/identify", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message ?? "Erreur.");
      } else {
        setResult(data);
        setIdent(data.identification);
      }
    } catch {
      setError("Pas de réseau. Réessaie.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPhotos([]);
    setCondition(null);
    setAskingPrice("");
    setResult(null);
    setIdent(null);
    setError(null);
  }

  if (result && ident) {
    return (
      <div className="flex flex-col gap-4">
        {result.lowConfidence && (
          <div className="rounded-xl bg-amber-100 p-3 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
            <strong>Identification incertaine</strong> ({Math.round(ident.confidence_0_1 * 100)} %). Vérifie et corrige les champs.
          </div>
        )}
        <IdentEditor value={ident} onChange={setIdent} defaultOpen={result.lowConfidence} />
        <p className="text-xs text-neutral-500">
          {result.meta.provider} · {(result.meta.latencyMsTotal / 1000).toFixed(1)} s · {result.meta.attempts} appel(s) · ~
          {result.meta.estCostEur.toFixed(4)} €
        </p>
        <p className="rounded-xl border border-dashed border-neutral-300 p-3 text-sm text-neutral-500 dark:border-neutral-700">
          Prix et verdict : prochaine étape (M2/M3).
        </p>
        <button onClick={reset} className="rounded-xl bg-neutral-900 py-4 text-lg font-semibold text-white dark:bg-white dark:text-neutral-900">
          Nouvel article
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-semibold">Photos</h2>
          <span className="text-sm text-neutral-500">{photos.length}/{max}</span>
        </div>
        <p className="mb-3 text-sm text-neutral-500">Cadre uniquement l&apos;article, pas de personnes. Ajoute l&apos;étiquette si possible.</p>
        <div className="grid grid-cols-3 gap-2">
          {photos.map((p, i) => (
            <div key={p.previewUrl} className="relative aspect-square overflow-hidden rounded-xl bg-neutral-200 dark:bg-neutral-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.previewUrl} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
              <button
                onClick={() => removePhoto(i)}
                className="absolute right-1 top-1 h-8 w-8 rounded-full bg-black/60 text-white"
                aria-label={`Supprimer la photo ${i + 1}`}
              >
                ×
              </button>
            </div>
          ))}
          {photos.length < max && (
            <button
              onClick={() => cameraRef.current?.click()}
              className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-neutral-400 text-3xl text-neutral-500"
              aria-label="Prendre une photo"
            >
              +
            </button>
          )}
        </div>
        {photos.length < max && (
          <button onClick={() => galleryRef.current?.click()} className="mt-2 text-sm text-neutral-500 underline">
            Choisir dans la galerie
          </button>
        )}
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        <input ref={galleryRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </section>

      <section>
        <h2 className="mb-2 font-semibold">État</h2>
        <div className="grid grid-cols-2 gap-2">
          {CONDITIONS.map((c) => (
            <button
              key={c.id}
              onClick={() => setCondition(c.id)}
              className={`rounded-xl border px-3 py-4 text-left ${
                condition === c.id
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                  : "border-neutral-300 dark:border-neutral-700"
              }`}
              aria-pressed={condition === c.id}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <label htmlFor="asking" className="mb-2 block font-semibold">
          Prix en boutique <span className="font-normal text-neutral-500">(optionnel)</span>
        </label>
        <div className="flex items-center gap-2">
          <input
            id="asking"
            inputMode="decimal"
            value={askingPrice}
            onChange={(e) => setAskingPrice(e.target.value.replace(/[^0-9.,]/g, ""))}
            className="w-full rounded-xl border border-neutral-300 bg-transparent px-4 py-4 text-lg dark:border-neutral-700"
            placeholder="ex : 4"
          />
          <span className="text-lg">€</span>
        </div>
      </section>

      {error && <p className="text-red-600">{error}</p>}

      <button
        onClick={submit}
        disabled={!canSubmit}
        className="sticky bottom-4 rounded-xl bg-neutral-900 py-5 text-lg font-bold text-white shadow-lg disabled:opacity-40 dark:bg-white dark:text-neutral-900"
      >
        {busy ? "Analyse en cours…" : "Analyser"}
      </button>
    </div>
  );
}
