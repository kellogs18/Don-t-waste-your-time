import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { identifyWithMistral } from "@/lib/identify/mistral";

const validContent = JSON.stringify({
  category: "Vêtements",
  brand: "Levi's",
  model_or_line: "",
  item_type: "jean droit",
  size_if_visible: "",
  material: "coton",
  notable_features: [],
  confidence_0_1: 0.7,
  search_query_fr: "levis jean droit",
  search_query_en: "levis straight jeans",
});

function reply(content: string, prompt = 1000, completion = 100) {
  return new Response(
    JSON.stringify({ choices: [{ message: { content } }], usage: { prompt_tokens: prompt, completion_tokens: completion } }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}

const photo = { mimeType: "image/jpeg", base64: "AAAA" };

describe("identifyWithMistral", () => {
  beforeEach(() => {
    vi.stubEnv("MISTRAL_API_KEY", "test-key");
    vi.stubEnv("MISTRAL_MODEL", "test-model");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends a base64 data URL and a strict json_schema, and maps empty strings to null", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reply(validContent));
    vi.stubGlobal("fetch", fetchMock);

    const r = await identifyWithMistral([photo]);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.mistral.ai/v1/chat/completions");
    expect(init.headers.authorization).toBe("Bearer test-key");
    const body = JSON.parse(init.body);
    expect(body.model).toBe("test-model");
    expect(body.messages[0].content[0]).toEqual({ type: "image_url", image_url: "data:image/jpeg;base64,AAAA" });
    expect(body.response_format.type).toBe("json_schema");
    expect(body.response_format.json_schema.strict).toBe(true);

    expect(r.attempts).toBe(1);
    expect(r.identification?.brand).toBe("Levi's");
    expect(r.identification?.model_or_line).toBeNull();
    expect(r.identification?.size_if_visible).toBeNull();
    expect(r.usage).toEqual({ inputTokens: 1000, outputTokens: 100 });
  });

  it("retries once on invalid JSON and sums usage across attempts", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(reply("{oops", 1000, 50)).mockResolvedValueOnce(reply(validContent, 1000, 100)));
    const r = await identifyWithMistral([photo]);
    expect(r.attempts).toBe(2);
    expect(r.identification).not.toBeNull();
    expect(r.usage).toEqual({ inputTokens: 2000, outputTokens: 150 });
  });

  it("returns null identification after two invalid replies", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(reply("not json"))));
    const r = await identifyWithMistral([photo]);
    expect(r.attempts).toBe(2);
    expect(r.identification).toBeNull();
  });

  it("throws on HTTP errors instead of retrying", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("unauthorized", { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(identifyWithMistral([photo])).rejects.toThrow(/Mistral HTTP 401/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
