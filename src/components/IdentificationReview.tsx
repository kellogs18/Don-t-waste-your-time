"use client";

import { useState } from "react";
import type { PreparedPhoto } from "@/lib/image";
import { CONDITIONS, type Condition, type Guess, type Identification } from "@/lib/types";

export const CONFIDENCE_THRESHOLD = 70;

/** Objet validé par l'utilisateur, prêt pour la recherche de prix. */
export interface ConfirmedItem {
  nom: string;
  marque: string | null;
  modele: string | null;
  categorie: string;
  etat: Condition;
  etat_raison: string;
  confiance: number;
  mots_cles_fr: string[];
  mots_cles_en: string[];
}

interface Props {
  photos: PreparedPhoto[];
  identification: Identification;
  onBack: () => void;
  onConfirm: (item: ConfirmedItem) => void;
}

function keywordsFromManual(nom: string, marque: string, modele: string): string[] {
  const precise = [marque, modele].filter(Boolean).join(" ").trim();
  const withName = [marque, modele || nom].filter(Boolean).join(" ").trim();
  return Array.from(new Set([precise, withName, nom].map((s) => s.trim()).filter(Boolean))).slice(0, 3);
}

export default function IdentificationReview({ photos, identification: id, onBack, onConfirm }: Props) {
  const uncertain = id.confiance < CONFIDENCE_THRESHOLD;
  const guesses = id.alternatives.length ? id.alternatives : [id as Guess];

  // En cas de doute, aucune option n'est présélectionnée : l'utilisateur doit choisir.
  const [selected, setSelected] = useState<number | null>(uncertain ? null : 0);
  const [editing, setEditing] = useState(false);
  const [etat, setEtat] = useState<Condition>(id.etat);
  const [form, setForm] = useState({ nom: id.nom, marque: id.marque ?? "", modele: id.modele ?? "" });

  function current(): ConfirmedItem | null {
    const base = { categorie: id.categorie, etat, etat_raison: id.etat_raison };
    if (editing) {
      if (!form.nom.trim()) return null;
      const kw = keywordsFromManual(form.nom, form.marque, form.modele);
      return {
        ...base,
        nom: form.nom.trim(),
        marque: form.marque.trim() || null,
        modele: form.modele.trim() || null,
        confiance: 100,
        mots_cles_fr: kw,
        mots_cles_en: kw,
      };
    }
    if (selected === null) return null;
    const g = selected === 0 && !uncertain ? id : guesses[selected];
    return {
      ...base,
      nom: g.nom,
      marque: g.marque,
      modele: g.modele,
      // Un choix explicite de l'utilisateur vaut confirmation.
      confiance: uncertain ? 100 : id.confiance,
      mots_cles_fr: g.mots_cles_fr,
      mots_cles_en: g.mots_cles_en,
    };
  }

  const item = current();

  return (
    <div className="space-y-5 pt-2">
      <header className="flex items-center justify-between">
        <button onClick={onBack} className="py-2 text-zinc-500 dark:text-zinc-400">
          ← Nouveau scan
        </button>
      </header>

      <div className="flex gap-2 overflow-x-auto">
        {photos.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.id} src={p.previewUrl} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
        ))}
      </div>

      {!uncertain && !editing && (
        <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{id.categorie}</p>
          <h1 className="mt-1 text-2xl leading-tight font-bold">{id.nom}</h1>
          {(id.marque || id.modele) && (
            <p className="mt-1 text-zinc-600 dark:text-zinc-300">{[id.marque, id.modele].filter(Boolean).join(" · ")}</p>
          )}
          <ConfidenceBar value={id.confiance} />
        </section>
      )}

      {uncertain && !editing && (
        <section className="space-y-3">
          <div className="rounded-xl bg-amber-100 p-4 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200">
            <p className="font-semibold">Identification incertaine ({id.confiance} %)</p>
            <p className="text-sm">Choisissez la bonne option ou corrigez manuellement.</p>
          </div>
          {guesses.map((g, i) => (
            <button
              key={i}
              onClick={() => setSelected(i)}
              className={`w-full rounded-2xl border-2 p-4 text-left transition ${
                selected === i
                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15"
                  : "border-transparent bg-white dark:bg-zinc-900"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{g.nom}</p>
                  {(g.marque || g.modele) && (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {[g.marque, g.modele].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                <span className="shrink-0 text-sm text-zinc-500 dark:text-zinc-400">{g.confiance} %</span>
              </div>
            </button>
          ))}
        </section>
      )}

      {editing && (
        <section className="space-y-3 rounded-2xl bg-white p-5 dark:bg-zinc-900">
          <h2 className="font-semibold">Corriger l&apos;identification</h2>
          <Field label="Nom de l'objet *" value={form.nom} onChange={(v) => setForm({ ...form, nom: v })} />
          <Field label="Marque" value={form.marque} onChange={(v) => setForm({ ...form, marque: v })} />
          <Field label="Modèle / variante" value={form.modele} onChange={(v) => setForm({ ...form, modele: v })} />
        </section>
      )}

      <button
        onClick={() => setEditing((e) => !e)}
        className="w-full py-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400"
      >
        {editing ? "Revenir aux propositions" : uncertain ? "Aucune ne correspond, je corrige" : "Modifier l'identification"}
      </button>

      <section className="rounded-2xl bg-white p-5 dark:bg-zinc-900">
        <label className="text-sm text-zinc-500 dark:text-zinc-400" htmlFor="etat">
          État visible
        </label>
        <select
          id="etat"
          value={etat}
          onChange={(e) => setEtat(e.target.value as Condition)}
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-transparent p-3 dark:border-zinc-700"
        >
          {CONDITIONS.map((c) => (
            <option key={c} value={c} className="dark:bg-zinc-900">
              {c}
            </option>
          ))}
        </select>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{id.etat_raison}</p>
      </section>

      {item && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Recherche : {item.mots_cles_fr.join(" · ")}</p>
      )}

      <button
        disabled={!item}
        onClick={() => item && onConfirm(item)}
        className="w-full rounded-2xl bg-emerald-500 py-5 text-lg font-bold text-white disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-800"
      >
        {item ? "Estimer le prix" : "Choisissez une option"}
      </button>
    </div>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  const color = value >= 85 ? "bg-emerald-500" : value >= CONFIDENCE_THRESHOLD ? "bg-lime-500" : "bg-amber-500";
  return (
    <div className="mt-4">
      <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400">
        <span>Confiance</span>
        <span>{value} %</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm text-zinc-500 dark:text-zinc-400">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-zinc-300 bg-transparent p-3 dark:border-zinc-700"
      />
    </label>
  );
}
