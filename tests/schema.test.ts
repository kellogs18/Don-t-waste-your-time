import { describe, expect, it } from "vitest";
import { identificationJsonSchema, identificationSchema, parseIdentification } from "@/lib/identify/schema";

const valid = {
  category: "Vêtements",
  brand: "Levi's",
  model_or_line: "501",
  item_type: "jean droit",
  size_if_visible: " W32 L32 ",
  material: "",
  notable_features: ["made in USA", " "],
  confidence_0_1: 0.82,
  search_query_fr: " levis 501 jean ",
  search_query_en: "levis 501 jeans",
};

describe("parseIdentification", () => {
  it("accepts valid JSON and normalises blanks", () => {
    const r = parseIdentification(JSON.stringify(valid));
    expect(r).not.toBeNull();
    expect(r!.material).toBeNull();
    expect(r!.size_if_visible).toBe("W32 L32");
    expect(r!.notable_features).toEqual(["made in USA"]);
    expect(r!.search_query_fr).toBe("levis 501 jean");
  });

  it("rejects malformed JSON", () => {
    expect(parseIdentification("{not json")).toBeNull();
    expect(parseIdentification(undefined)).toBeNull();
  });

  it("rejects out-of-range confidence and missing fields", () => {
    expect(parseIdentification(JSON.stringify({ ...valid, confidence_0_1: 1.4 }))).toBeNull();
    const { search_query_en: _omit, ...missing } = valid;
    void _omit;
    expect(parseIdentification(JSON.stringify(missing))).toBeNull();
  });
});

describe("schemas stay in sync", () => {
  it("JSON schema requires exactly the zod keys", () => {
    expect([...identificationJsonSchema.required].sort()).toEqual(Object.keys(identificationSchema.shape).sort());
  });
});

describe("mistralJsonSchema", () => {
  it("has no nullable unions, forbids extra keys, and keeps the same required keys", async () => {
    const { mistralJsonSchema } = await import("@/lib/identify/schema");
    for (const p of Object.values(mistralJsonSchema.properties) as { type: unknown; description?: string }[]) {
      expect(Array.isArray(p.type)).toBe(false);
      expect(p.description ?? "").not.toMatch(/\bnull\b/);
    }
    expect(mistralJsonSchema.additionalProperties).toBe(false);
    expect([...mistralJsonSchema.required].sort()).toEqual(Object.keys(identificationSchema.shape).sort());
  });
});
