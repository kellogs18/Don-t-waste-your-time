// Types partagés entre le client et les routes API.

export const CONDITIONS = [
  "neuf",
  "comme neuf",
  "bon état",
  "état correct",
  "pour pièces",
] as const;

export type Condition = (typeof CONDITIONS)[number];

export interface Guess {
  nom: string;
  marque: string | null;
  modele: string | null;
  confiance: number;
  mots_cles_fr: string[];
  mots_cles_en: string[];
}

export interface Identification {
  nom: string;
  marque: string | null;
  modele: string | null;
  categorie: string;
  etat: Condition;
  etat_raison: string;
  confiance: number;
  mots_cles_fr: string[];
  mots_cles_en: string[];
  /** Les 3 hypothèses les plus probables, la première étant la principale. */
  alternatives: Guess[];
}

export interface ApiError {
  code: string;
  message: string;
}

export interface UploadImage {
  media_type: "image/jpeg" | "image/png" | "image/webp";
  data: string; // base64 sans préfixe data:
}
