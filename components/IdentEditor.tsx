"use client";

import { useState } from "react";
import type { Identification } from "@/lib/identify/schema";

type TextField = "brand" | "model_or_line" | "item_type" | "category" | "size_if_visible" | "material" | "search_query_fr" | "search_query_en";

const FIELDS: { key: TextField; label: string }[] = [
  { key: "brand", label: "Marque" },
  { key: "model_or_line", label: "Modèle / ligne" },
  { key: "item_type", label: "Type" },
  { key: "category", label: "Catégorie" },
  { key: "size_if_visible", label: "Taille" },
  { key: "material", label: "Matière" },
  { key: "search_query_fr", label: "Recherche (FR)" },
  { key: "search_query_en", label: "Recherche (EN)" },
];

export function IdentEditor({
  value,
  onChange,
  defaultOpen,
}: {
  value: Identification;
  onChange: (v: Identification) => void;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const title = [value.brand, value.model_or_line, value.item_type].filter(Boolean).join(" · ");

  function set(key: TextField, raw: string) {
    const required = key === "item_type" || key === "category" || key.startsWith("search_query");
    onChange({ ...value, [key]: raw === "" && !required ? null : raw });
  }

  return (
    <section className="rounded-xl border border-neutral-300 p-4 dark:border-neutral-700">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold">{title || "Article non identifié"}</p>
          <p className="text-sm text-neutral-500">
            {value.category}
            {value.size_if_visible ? ` · Taille ${value.size_if_visible}` : ""}
            {value.material ? ` · ${value.material}` : ""}
          </p>
          {value.notable_features.length > 0 && (
            <p className="mt-1 text-sm text-neutral-500">{value.notable_features.join(", ")}</p>
          )}
        </div>
        <button onClick={() => setOpen((o) => !o)} className="shrink-0 text-sm underline">
          {open ? "Fermer" : "Modifier"}
        </button>
      </div>
      {open && (
        <div className="mt-4 flex flex-col gap-3">
          {FIELDS.map((f) => (
            <label key={f.key} className="flex flex-col gap-1 text-sm">
              <span className="text-neutral-500">{f.label}</span>
              <input
                value={value[f.key] ?? ""}
                onChange={(e) => set(f.key, e.target.value)}
                className="rounded-lg border border-neutral-300 bg-transparent px-3 py-3 text-base dark:border-neutral-700"
              />
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
