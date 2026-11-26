import { z } from "zod";

// Single source of truth for the identification payload.
// The zod schema validates; the JSON schema is sent to Gemini as responseJsonSchema.

export const identificationSchema = z.object({
  category: z.string().min(1),
  brand: z.string().nullable(),
  model_or_line: z.string().nullable(),
  item_type: z.string().min(1),
  size_if_visible: z.string().nullable(),
  material: z.string().nullable(),
  notable_features: z.array(z.string()),
  confidence_0_1: z.number().min(0).max(1),
  search_query_fr: z.string().min(1),
  search_query_en: z.string().min(1),
});

export type Identification = z.infer<typeof identificationSchema>;

const nullableString = { type: ["string", "null"] };

export const identificationJsonSchema = {
  type: "object",
  properties: {
    category: { type: "string", description: "Catégorie large, en français (ex: Vêtements, Chaussures, Sacs, Vaisselle, Électronique, Jouets, Livres)." },
    brand: { ...nullableString, description: "Marque lisible ou reconnaissable. null si inconnue." },
    model_or_line: { ...nullableString, description: "Modèle ou ligne de produit (ex: '501', 'Speedy 30', 'Air Max 90'). null si inconnu." },
    item_type: { type: "string", description: "Type précis d'article en français (ex: jean droit, sac à main, veste en jean)." },
    size_if_visible: { ...nullableString, description: "Taille lue sur une étiquette visible. null sinon. Ne jamais deviner." },
    material: { ...nullableString, description: "Matière principale si lisible sur l'étiquette ou évidente. null sinon." },
    notable_features: { type: "array", items: { type: "string" }, description: "Détails qui changent le prix: édition limitée, made in, coloris, défauts visibles." },
    confidence_0_1: { type: "number", minimum: 0, maximum: 1, description: "Confiance globale dans l'identification marque + modèle." },
    search_query_fr: { type: "string", description: "Requête courte (3 à 6 mots) pour chercher cet article sur eBay.fr: marque + modèle + type. Pas de taille ni d'état." },
    search_query_en: { type: "string", description: "Même requête en anglais." },
  },
  required: [
    "category", "brand", "model_or_line", "item_type", "size_if_visible", "material",
    "notable_features", "confidence_0_1", "search_query_fr", "search_query_en",
  ],
  propertyOrdering: [
    "category", "brand", "model_or_line", "item_type", "size_if_visible", "material",
    "notable_features", "confidence_0_1", "search_query_fr", "search_query_en",
  ],
} as const;

// Mistral's docs don't cover nullable union types in strict mode, so its schema
// uses plain strings ("" when unknown). parseIdentification turns "" into null.
function toMistralSchema() {
  const properties: Record<string, unknown> = {};
  for (const [key, prop] of Object.entries(identificationJsonSchema.properties)) {
    const p = prop as { type: unknown; description?: string };
    if (Array.isArray(p.type)) {
      properties[key] = {
        ...p,
        type: "string",
        // Drop the "null si inconnu." sentence; replace with the empty-string rule.
        description: `${(p.description ?? "").replace(/\s*null[^.]*\./g, "")} Chaîne vide "" si inconnu.`.trim(),
      };
    } else {
      properties[key] = p;
    }
  }
  return {
    type: "object",
    properties,
    required: [...identificationJsonSchema.required],
    additionalProperties: false,
  };
}

export const mistralJsonSchema = toMistralSchema();

export const IDENTIFY_PROMPT = `Tu aides un revendeur dans une friperie en France.
Identifie l'article sur les photos (1 à 3 photos du même article: vue d'ensemble, étiquette, détails).
Règles:
- Lis les étiquettes quand elles sont visibles; n'invente jamais une marque, une taille ou une matière.
- Si la marque n'est pas identifiable, laisse le champ vide (null ou "") et baisse la confiance.
- confidence_0_1 reflète ta certitude sur marque + modèle, pas sur la catégorie.
- Les requêtes de recherche doivent ressembler à un titre d'annonce: marque, modèle, type. Sans taille, sans état, sans couleur sauf si elle définit le modèle.
Réponds uniquement avec le JSON demandé.`;

/** Parse raw model text; returns null on invalid JSON or schema mismatch. */
export function parseIdentification(text: string | undefined): Identification | null {
  if (!text) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  const result = identificationSchema.safeParse(raw);
  if (!result.success) return null;
  const v = result.data;
  // Normalise empty strings to null so the UI and queries stay clean.
  const clean = (s: string | null) => (s && s.trim() ? s.trim() : null);
  return {
    ...v,
    brand: clean(v.brand),
    model_or_line: clean(v.model_or_line),
    size_if_visible: clean(v.size_if_visible),
    material: clean(v.material),
    notable_features: v.notable_features.map((f) => f.trim()).filter(Boolean),
    search_query_fr: v.search_query_fr.trim(),
    search_query_en: v.search_query_en.trim(),
  };
}
