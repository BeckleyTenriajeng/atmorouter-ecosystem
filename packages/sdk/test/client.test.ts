import { afterEach, describe, expect, it, vi } from "vitest";
import { AtmoRouter } from "../src/client.js";
import { AtmoRouterAuthError, AtmoRouterError } from "../src/errors.js";
import { DEFAULT_BASE_URL } from "../src/types.js";

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.ATMOROUTER_API_KEY;
});

function jsonResponse(status: number, body: unknown, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

describe("AtmoRouter.listModels", () => {
  it("parses the public catalog and does not send a key", async () => {
    const fetchMock = vi.fn(async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      const url = String(input);
      expect(url).toBe("https://atmorouter.dev/v1/models");
      expect(init?.method).toBe("GET");
      const headers = new Headers(init?.headers);
      expect(headers.get("Authorization")).toBeNull();
      expect(headers.get("User-Agent") ?? "").toMatch(/AtmoRouter-SDK/);
      return jsonResponse(200, {
        object: "list",
        data: [
          { id: "zai/glm-5.3", family: "Zhipu", pricing: { input: 0.0035, output: 0.011 } },
          { id: "cc/claude-sonnet-5-5", family: "Claude" },
        ],
      });
    });

    const client = new AtmoRouter({ fetch: fetchMock as unknown as typeof fetch });
    const models = await client.listModels();
    expect(models.map((m) => m.id)).toEqual(["zai/glm-5.3", "cc/claude-sonnet-5-5"]);
  });

  it("finds models by id substring", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(200, {
        data: [
          { id: "zai/glm-5.3" },
          { id: "zai/glm-5.3-flash" },
          { id: "cc/claude-sonnet-5-5" },
        ],
      }),
    );
    const client = new AtmoRouter({ fetch: fetchMock as unknown as typeof fetch });
    const found = await client.findModels("glm-5.3-flash");
    expect(found.map((m) => m.id)).toEqual(["zai/glm-5.3-flash"]);
  });

  it("throws when the catalog payload is malformed", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(200, { object: "list" }));
    const client = new AtmoRouter({ fetch: fetchMock as unknown as typeof fetch });
    await expect(client.listModels()).rejects.toBeInstanceOf(AtmoRouterError);
  });
});

describe("AtmoRouter.chatCompletions", () => {
  it("sends Authorization and returns the completion", async () => {
    const fetchMock = vi.fn(async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      expect(String(input)).toBe("https://atmorouter.dev/v1/chat/completions");
      const headers = new Headers(init?.headers);
      expect(headers.get("Authorization")).toBe("Bearer ar-test-key");
      const body = JSON.parse(String(init?.body));
      expect(body.model).toBe("zai/glm-5.3-flash");
      return jsonResponse(200, {
        id: "chatcmpl-1",
        choices: [{ message: { role: "assistant", content: "pong" } }],
      });
    });

    const client = new AtmoRouter({ apiKey: "ar-test-key", fetch: fetchMock as unknown as typeof fetch });
    const result = await client.chatCompletions({
      model: "zai/glm-5.3-flash",
      messages: [{ role: "user", content: "ping" }],
    });
    expect(result.choices[0]?.message.content).toBe("pong");
  });

  it("requires a key", async () => {
    const client = new AtmoRouter({ fetch: vi.fn() as unknown as typeof fetch });
    await expect(
      client.chatCompletions({ model: "zai/glm-5.3-flash", messages: [] }),
    ).rejects.toBeInstanceOf(AtmoRouterAuthError);
  });

  it("maps HTTP 401 to AtmoRouterAuthError", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(401, { error: { message: "invalid api key", code: "unauthorized" } }),
    );
    const client = new AtmoRouter({ apiKey: "ar-bad", fetch: fetchMock as unknown as typeof fetch });
    await expect(
      client.chatCompletions({ model: "zai/glm-5.3-flash", messages: [{ role: "user", content: "x" }] }),
    ).rejects.toMatchObject({ name: "AtmoRouterAuthError", status: 401 });
  });
});

describe("AtmoRouter.messages", () => {
  it("posts to /v1/messages with the Anthropic version header", async () => {
    const fetchMock = vi.fn(async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      expect(String(input)).toBe("https://atmorouter.dev/v1/messages");
      const headers = new Headers(init?.headers);
      expect(headers.get("anthropic-version")).toBe("2023-06-01");
      return jsonResponse(200, {
        content: [{ type: "text", text: "pong" }],
      });
    });
    const client = new AtmoRouter({ apiKey: "ar-test-key", fetch: fetchMock as unknown as typeof fetch });
    const result = await client.messages({
      model: "cc/claude-haiku-5-5",
      max_tokens: 32,
      messages: [{ role: "user", content: "ping" }],
    });
    expect(result.content[0]?.text).toBe("pong");
  });
});

describe("AtmoRouter.checkKey", () => {
  it("treats HTTP 400 model-is-required as accepted", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(400, { error: { message: "model is required" } }));
    const client = new AtmoRouter({ apiKey: "ar-test-key", fetch: fetchMock as unknown as typeof fetch });
    await expect(client.checkKey()).resolves.toEqual({ ok: true, status: 400, reason: "accepted" });
  });

  it("treats HTTP 401 as rejected", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(401, { error: { message: "invalid api key" } }));
    const client = new AtmoRouter({ apiKey: "ar-bad", fetch: fetchMock as unknown as typeof fetch });
    const result = await client.checkKey();
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("rejected");
  });

  it("treats HTTP 429 as inconclusive", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(429, { error: "rate limited" }));
    const client = new AtmoRouter({ apiKey: "ar-test-key", fetch: fetchMock as unknown as typeof fetch });
    const result = await client.checkKey();
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("inconclusive");
  });
});

describe("base URL", () => {
  it("defaults to the public /v1 endpoint", () => {
    const client = new AtmoRouter({ apiKey: "ar-x" });
    expect(client.baseUrl).toBe(`${DEFAULT_BASE_URL}/`);
  });
});
