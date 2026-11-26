// Editable app-level settings. Platform fees live in config/fees.ts (M3).

export const CONDITIONS = [
  { id: "neuf_etiquette", label: "Neuf avec étiquette" },
  { id: "tres_bon", label: "Très bon" },
  { id: "bon", label: "Bon" },
  { id: "satisfaisant", label: "Satisfaisant" },
] as const;

export type ConditionId = (typeof CONDITIONS)[number]["id"];

export const appConfig = {
  photos: {
    maxCount: 3,
    maxEdgePx: 1024,
    jpegQuality: 0.8,
    // Server-side guard per photo after client compression.
    maxBytesPerPhoto: 1_500_000,
  },
  identification: {
    // Below this, the UI shows "identification incertaine" and opens the editor.
    lowConfidenceThreshold: 0.5,
  },
  costs: {
    // Kill switch: /api/identify refuses new calls once the month's estimated
    // spend (cost_ledger, Europe/Paris calendar month) reaches this value.
    monthlyCapEur: 15,
  },
  // Used from M2/M4 onwards; kept here so all knobs live in one file.
  scans: { dailyCapPerUser: 30 },
  ebayCache: { statsTtlHours: 72, listingsTtlHours: 6 },
} as const;
