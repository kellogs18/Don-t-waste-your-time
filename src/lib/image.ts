"use client";

import type { UploadImage } from "./types";

const MAX_SIDE = 1568; // au-delà, le modèle de vision redimensionne de toute façon
const QUALITY = 0.85;

export interface PreparedPhoto {
  id: string;
  previewUrl: string; // data URL JPEG, réutilisable pour l'affichage et la sauvegarde
  upload: UploadImage;
}

/** Redimensionne et compresse une photo en JPEG avant l'envoi au serveur. */
export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Format de photo non pris en charge. Utilisez une photo JPEG ou PNG.");
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Impossible de traiter la photo sur cet appareil.");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const dataUrl = canvas.toDataURL("image/jpeg", QUALITY);
  return {
    id: crypto.randomUUID(),
    previewUrl: dataUrl,
    upload: { media_type: "image/jpeg", data: dataUrl.split(",")[1] },
  };
}

/** Petite vignette pour le stockage local (localStorage est limité à ~5 Mo). */
export async function makeThumbnail(dataUrl: string, side = 320): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const scale = Math.min(1, side / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.7);
}
