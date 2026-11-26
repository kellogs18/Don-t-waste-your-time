"use client";

import { useRef, useState } from "react";
import { preparePhoto, type PreparedPhoto } from "@/lib/image";
import type { ApiError, Identification } from "@/lib/types";
import IdentificationReview, { type ConfirmedItem } from "./IdentificationReview";
import ErrorBox from "./ErrorBox";

const MAX_PHOTOS = 3;

type Phase = "photos" | "analyzing" | "review" | "confirmed";

export default function Scanner() {
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<PreparedPhoto[]>([]);
  const [phase, setPhase] = useState<Phase>("photos");
  const [error, setError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [identification, setIdentification] = useState<Identification | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedItem | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const room = MAX_PHOTOS - photos.length;
    const selected = Array.from(files).slice(0, room);
    if (files.length > room) setError(`Maximum ${MAX_PHOTOS} photos par objet.`);
    setPreparing(true);
    try {
      const prepared = await Promise.all(selected.map(preparePhoto));
      setPhotos((p) => [...p, ...prepared].slice(0, MAX_PHOTOS));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible de lire la photo.");
    } finally {
      setPreparing(false);
      if (cameraInput.current) cameraInput.current.value = "";
      if (galleryInput.current) galleryInput.current.value = "";
    }
  }

  async function analyze() {
    setError(null);
    setPhase("analyzing");
    try {
      const res = await fetch("/api/identify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images: photos.map((p) => p.upload) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError((data as ApiError | null)?.message ?? "Le service d'identification ne répond pas. Réessayez.");
        setPhase("photos");
        return;
      }
      setIdentification(data as Identification);
      setPhase("review");
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
      setPhase("photos");
    }
  }

  function reset() {
    setPhotos([]);
    setIdentification(null);
    setConfirmed(null);
    setError(null);
    setPhase("photos");
  }

  const hiddenInputs = (
    <>
      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      <input
        ref={galleryInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
    </>
  );

  if (phase === "review" && identification) {
    return (
      <IdentificationReview
        photos={photos}
        identification={identification}
        onBack={reset}
        onConfirm={(item) => {
          setConfirmed(item);
          setPhase("confirmed");
        }}
      />
    );
  }

  if (phase === "confirmed" && confirmed) {
    // Étape 2 : ici s'affichera la carte de prix eBay.
    return (
      <div className="space-y-4 pt-4">
        <h1 className="text-2xl font-bold">{confirmed.nom}</h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          État : {confirmed.etat} · Mots-clés : {confirmed.mots_cles_fr.join(", ")}
        </p>
        <p className="rounded-xl bg-amber-100 p-4 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          L&apos;estimation des prix arrive à l&apos;étape 2.
        </p>
        <button onClick={reset} className="w-full rounded-2xl bg-zinc-200 py-4 font-semibold dark:bg-zinc-800">
          Nouveau scan
        </button>
      </div>
    );
  }

  const analyzing = phase === "analyzing";

  // Écran d'accueil : aucune photo encore
  if (photos.length === 0) {
    return (
      <div className="flex min-h-[calc(100dvh-7rem)] flex-col">
        {hiddenInputs}
        <header className="pt-2">
          <h1 className="text-3xl font-black tracking-tight">
            Flip<span className="text-emerald-500">Check</span>
          </h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Combien ça vaut, avant d&apos;acheter.</p>
        </header>

        {error && <ErrorBox message={error} className="mt-4" />}

        <div className="mt-auto flex flex-col items-center gap-5 pb-4">
          <button
            onClick={() => cameraInput.current?.click()}
            disabled={preparing}
            className="flex aspect-square w-64 max-w-full flex-col items-center justify-center gap-3 rounded-full bg-emerald-500 text-white shadow-2xl shadow-emerald-500/30 transition active:scale-95 disabled:opacity-60"
          >
            <CameraIcon className="h-20 w-20" />
            <span className="text-xl font-bold">{preparing ? "Préparation…" : "Scanner un objet"}</span>
          </button>
          <button
            onClick={() => galleryInput.current?.click()}
            disabled={preparing}
            className="w-full rounded-2xl border border-zinc-300 py-4 font-semibold text-zinc-700 active:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:active:bg-zinc-900"
          >
            Importer depuis la galerie
          </button>
        </div>
      </div>
    );
  }

  // Une à trois photos prêtes
  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col">
      {hiddenInputs}
      <header className="flex items-center justify-between pt-2">
        <button onClick={reset} disabled={analyzing} className="py-2 text-zinc-500 dark:text-zinc-400">
          ← Annuler
        </button>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {photos.length}/{MAX_PHOTOS} photos
        </span>
      </header>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {photos.map((p) => (
          <div key={p.id} className="relative aspect-square overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.previewUrl} alt="" className="h-full w-full object-cover" />
            {!analyzing && (
              <button
                onClick={() => setPhotos((ps) => ps.filter((x) => x.id !== p.id))}
                aria-label="Retirer la photo"
                className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white"
              >
                ×
              </button>
            )}
          </div>
        ))}
        {photos.length < MAX_PHOTOS && !analyzing && (
          <button
            onClick={() => cameraInput.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-zinc-300 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
          >
            <CameraIcon className="h-7 w-7" />
            <span className="text-xs">Ajouter</span>
          </button>
        )}
      </div>

      <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
        Astuce : ajoutez une photo de l&apos;étiquette ou de la référence pour une identification plus précise.
      </p>

      {error && <ErrorBox message={error} className="mt-4" />}

      <div className="mt-auto space-y-3 pb-4">
        {photos.length < MAX_PHOTOS && !analyzing && (
          <button
            onClick={() => galleryInput.current?.click()}
            className="w-full rounded-2xl border border-zinc-300 py-4 font-semibold text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
          >
            Ajouter depuis la galerie
          </button>
        )}
        <button
          onClick={analyze}
          disabled={analyzing || preparing}
          className="w-full rounded-2xl bg-emerald-500 py-5 text-lg font-bold text-white shadow-lg shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-70"
        >
          {analyzing ? (
            <span className="inline-flex items-center gap-2">
              <Spinner /> Identification en cours…
            </span>
          ) : (
            "Identifier l'objet"
          )}
        </button>
      </div>
    </div>
  );
}

function CameraIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.8 6.2 8 4.5A1.5 1.5 0 0 1 9.2 4h5.6a1.5 1.5 0 0 1 1.2.5l1.2 1.7H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8.2a2 2 0 0 1 2-2h1.8Z"
      />
      <circle cx="12" cy="13" r="3.8" />
    </svg>
  );
}

export function Spinner() {
  return <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />;
}
