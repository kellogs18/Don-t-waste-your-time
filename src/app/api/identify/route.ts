import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { CONDITIONS, type ApiError, type Identification } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

// Modèle configurable via l'environnement ; Claude Opus 5.5 par défaut.
const MODEL = process.env.VISION_MODEL || "claude-opus-5-5";
const MAX_IMAGE_BYTES = 3_500_000; // par image, après décodage base64

const RequestSchema = z.object({
  images: z
    .array(
      z.object({
        media_type: z.enum(["image/jpeg", "image/png", "image/webp"]),
        data: z.string().min(100),
      }),
    )
    .min(1)
    .max(3),
});

const GuessSchema = z.object({
  nom: z.string(),
  marque: z.string().nullable(),
  modele: z.string().nullable(),
  confiance: z.number().int(),
  mots_cles_fr: z.array(z.string()),
  mots_cles_en: z.array(z.string()),
});

const ResultSchema = z.object({
  image_exploitable: z.boolean(),
  probleme_image: z.string().nullable(),
  nom: z.string(),
  marque: z.string().nullable(),
  modele: z.string().nullable(),
  categorie: z.string(),
  etat: z.enum(CONDITIONS),
  etat_raison: z.string(),
  confiance: z.number().int(),
  mots_cles_fr: z.array(z.string()),
  mots_cles_en: z.array(z.string()),
  alternatives: z.array(GuessSchema),
});

const SYSTEM_PROMPT = `Tu es un expert en revente d'objets d'occasion en France (brocantes, vide-greniers, Leboncoin, Vinted, eBay).
On te montre 1 à 3 photos d'un même objet. Identifie-le aussi précisément que possible pour qu'un revendeur puisse estimer son prix.

Règles :
- nom : nom court et précis de l'objet, en français (ex. « Console Nintendo Switch OLED »).
- marque / modele : null si inconnus. Le modèle inclut la variante utile au prix (capacité, taille, couleur, édition, référence).
- categorie : catégorie marketplace en français (ex. « Jeux vidéo », « Vêtements femme », « Électroménager »).
- etat : uniquement d'après ce qui est visible sur les photos, parmi : neuf, comme neuf, bon état, état correct, pour pièces. etat_raison : une seule phrase courte en français qui justifie.
- confiance : entier de 0 à 100 sur l'exactitude de l'identification (marque + modèle). Sois honnête : sous 70 si le modèle exact n'est pas lisible ou si plusieurs modèles se ressemblent.
- mots_cles_fr et mots_cles_en : 2 à 3 requêtes de recherche marketplace chacune, de la plus précise à la plus large, sans mots sur l'état (pas de « occasion », « used »).
- alternatives : exactement 3 hypothèses classées par probabilité ; la première reprend ton identification principale. Chaque hypothèse a ses propres mots-clés.
- image_exploitable : false si les photos sont trop floues, trop sombres, trop coupées ou ne montrent aucun objet identifiable. Dans ce cas, probleme_image explique en une phrase en français ce qui ne va pas et comment reprendre la photo ; remplis quand même les autres champs au mieux avec une confiance basse. Sinon probleme_image vaut null.`;

function error(status: number, code: string, message: string) {
  return Response.json({ code, message } satisfies ApiError, { status });
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return error(
      500,
      "config",
      "La clé API du modèle de vision n'est pas configurée sur le serveur (ANTHROPIC_API_KEY).",
    );
  }

  let body: z.infer<typeof RequestSchema>;
  try {
    body = RequestSchema.parse(await req.json());
  } catch {
    return error(400, "requete_invalide", "Envoyez entre 1 et 3 photos (JPEG, PNG ou WebP).");
  }

  for (const img of body.images) {
    if ((img.data.length * 3) / 4 > MAX_IMAGE_BYTES) {
      return error(413, "image_trop_lourde", "Une des photos est trop lourde. Réessayez avec une photo plus petite.");
    }
  }

  const client = new Anthropic();

  try {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      // Si le modèle principal refuse, l'API relance automatiquement sur un modèle de repli.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "medium",
        format: betaZodOutputFormat(ResultSchema),
      },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            ...body.images.map((img) => ({
              type: "image" as const,
              source: { type: "base64" as const, media_type: img.media_type, data: img.data },
            })),
            { type: "text", text: "Identifie cet objet." },
          ],
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return error(422, "refus", "Le modèle n'a pas pu analyser ces photos. Essayez avec d'autres photos.");
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      return error(502, "reponse_invalide", "Réponse incomplète du service d'identification. Réessayez.");
    }

    const r = response.parsed_output;
    if (!r.image_exploitable) {
      return error(
        422,
        "photo_floue",
        r.probleme_image || "La photo est trop floue ou trop sombre pour identifier l'objet. Reprenez-la avec plus de lumière.",
      );
    }

    const alternatives = r.alternatives.slice(0, 3).map((g) => ({ ...g, confiance: clamp(g.confiance) }));
    const result: Identification = {
      nom: r.nom,
      marque: r.marque,
      modele: r.modele,
      categorie: r.categorie,
      etat: r.etat,
      etat_raison: r.etat_raison,
      confiance: clamp(r.confiance),
      mots_cles_fr: r.mots_cles_fr.slice(0, 3),
      mots_cles_en: r.mots_cles_en.slice(0, 3),
      alternatives,
    };
    return Response.json(result);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
      return error(500, "config", "La clé API du modèle de vision est invalide. Vérifiez ANTHROPIC_API_KEY.");
    }
    if (e instanceof Anthropic.RateLimitError) {
      return error(429, "quota", "Trop de demandes en ce moment. Patientez quelques secondes et réessayez.");
    }
    if (e instanceof Anthropic.BadRequestError) {
      console.error("identify: bad request", e.message);
      return error(400, "image_refusee", "Ces photos n'ont pas pu être lues. Essayez un autre format ou une autre photo.");
    }
    if (e instanceof Anthropic.APIConnectionError) {
      return error(503, "service_indisponible", "Le service d'identification est injoignable. Vérifiez votre connexion et réessayez.");
    }
    if (e instanceof Anthropic.APIError) {
      console.error("identify: API error", e.status, e.message);
      return error(503, "service_indisponible", "Le service d'identification est temporairement indisponible. Réessayez dans un instant.");
    }
    console.error("identify: unexpected", e);
    return error(500, "inconnu", "Une erreur inattendue est survenue pendant l'identification.");
  }
}
