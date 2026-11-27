import { AtmoRouterAuthError, AtmoRouterError } from "./errors.js";
import {
  DEFAULT_BASE_URL,
  DEFAULT_USER_AGENT,
  type ChatCompletion,
  type ChatCompletionRequest,
  type ClientOptions,
  type KeyCheckResult,
  type ListModelsResponse,
  type MessagesRequest,
  type MessagesResponse,
  type Model,
} from "./types.js";

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, "") + "/";
}

function errorMessageFromBody(body: unknown, fallback: string): { message: string; code?: string } {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const err = record.error;
    if (typeof err === "string") return { message: err };
    if (err && typeof err === "object") {
      const inner = err as Record<string, unknown>;
      const message = typeof inner.message === "string" ? inner.message : fallback;
      const code = typeof inner.code === "string" ? inner.code : undefined;
      return { message, code };
    }
    if (typeof record.message === "string") return { message: record.message };
  }
  if (typeof body === "string" && body.trim()) return { message: body.slice(0, 500) };
  return { message: fallback };
}

export class AtmoRouter {
  readonly baseUrl: string;
  readonly apiKey: string | undefined;
  readonly timeoutMs: number;
  readonly userAgent: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: ClientOptions = {}) {
    this.baseUrl = normalizeBaseUrl(options.baseUrl ?? DEFAULT_BASE_URL);
    this.apiKey = options.apiKey ?? process.env["ATMOROUTER_API_KEY"];
    this.timeoutMs = options.timeoutMs ?? 60_000;
    this.userAgent = options.userAgent ?? DEFAULT_USER_AGENT;
    this.fetchImpl = options.fetch ?? fetch;
  }

  /**
   * Public catalog. No API key is required.
   * `GET {baseUrl}models`
   */
  async listModels(): Promise<Model[]> {
    const payload = await this.request<ListModelsResponse>("models", { method: "GET", auth: false });
    if (!payload || !Array.isArray(payload.data)) {
      throw new AtmoRouterError("Unexpected /models response: missing data array", { body: payload });
    }
    return payload.data;
  }

  /** Filter the public catalog by a case-insensitive substring of the model id or family. */
  async findModels(search: string): Promise<Model[]> {
    const needle = search.trim().toLowerCase();
    const models = await this.listModels();
    if (!needle) return models;
    return models.filter((m) => {
      const id = m.id.toLowerCase();
      const family = (m.family ?? "").toLowerCase();
      return id.includes(needle) || family.includes(needle);
    });
  }

  /**
   * `POST {baseUrl}chat/completions`
   * Requires an API key. This is a billed request when it succeeds.
   */
  async chatCompletions(request: ChatCompletionRequest): Promise<ChatCompletion> {
    this.requireKey();
    if (request.stream) {
      throw new AtmoRouterError("Streaming is not supported by this SDK method; omit stream or use the raw HTTP API");
    }
    return this.request<ChatCompletion>("chat/completions", {
      method: "POST",
      auth: true,
      body: request,
    });
  }

  /**
   * `POST {baseUrl}messages` (Anthropic Messages API on the same `/v1` prefix).
   * Requires an API key. This is a billed request when it succeeds.
   */
  async messages(request: MessagesRequest): Promise<MessagesResponse> {
    this.requireKey();
    if (request.stream) {
      throw new AtmoRouterError("Streaming is not supported by this SDK method; omit stream or use the raw HTTP API");
    }
    return this.request<MessagesResponse>("messages", {
      method: "POST",
      auth: true,
      body: request,
      headers: { "anthropic-version": "2023-06-01" },
    });
  }

  /**
   * Validate an inference key without running a model or incurring a charge.
   * Posts an empty Chat Completions body. A valid key is rejected with HTTP 400
   * and a “model is required” message. HTTP 401 means the key was rejected.
   * HTTP 429 is inconclusive.
   */
  async checkKey(): Promise<KeyCheckResult> {
    this.requireKey();
    const { status, bodyText } = await this.requestRaw("chat/completions", {
      method: "POST",
      auth: true,
      body: {},
    });
    const lowered = bodyText.toLowerCase();
    if (status === 400 && lowered.includes("model is required")) {
      return { ok: true, status, reason: "accepted" };
    }
    if (status === 401 || status === 403) {
      return { ok: false, status, reason: "rejected", detail: bodyText.slice(0, 300) };
    }
    if (status === 429) {
      return { ok: false, status, reason: "inconclusive", detail: "rate limited; wait and try later" };
    }
    return {
      ok: false,
      status,
      reason: "inconclusive",
      detail: bodyText.slice(0, 300) || `unexpected status ${status}`,
    };
  }

  private requireKey(): string {
    if (!this.apiKey) {
      throw new AtmoRouterAuthError(
        "Missing API key. Set ATMOROUTER_API_KEY or pass apiKey to the AtmoRouter constructor.",
      );
    }
    return this.apiKey;
  }

  private async request<T>(
    path: string,
    options: { method: string; auth: boolean; body?: unknown; headers?: Record<string, string> },
  ): Promise<T> {
    const { status, bodyText } = await this.requestRaw(path, options);
    let parsed: unknown = undefined;
    if (bodyText) {
      try {
        parsed = JSON.parse(bodyText);
      } catch {
        parsed = bodyText;
      }
    }
    if (status >= 200 && status < 300) {
      return parsed as T;
    }
    const { message, code } = errorMessageFromBody(parsed, `AtmoRouter request failed with HTTP ${status}`);
    if (status === 401 || status === 403) {
      throw new AtmoRouterAuthError(message, { status, code, body: parsed });
    }
    throw new AtmoRouterError(message, { status, code, body: parsed });
  }

  private async requestRaw(
    path: string,
    options: { method: string; auth: boolean; body?: unknown; headers?: Record<string, string> },
  ): Promise<{ status: number; bodyText: string }> {
    const url = new URL(path.replace(/^\/+/, ""), this.baseUrl);
    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": this.userAgent,
      ...options.headers,
    };
    let body: string | undefined;
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(options.body);
    }
    if (options.auth) {
      headers.Authorization = `Bearer ${this.requireKey()}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetchImpl(url, {
        method: options.method,
        headers,
        body,
        signal: controller.signal,
      });
      const bodyText = await response.text();
      return { status: response.status, bodyText };
    } catch (err) {
      if (err instanceof AtmoRouterError) throw err;
      const message = err instanceof Error ? err.message : String(err);
      throw new AtmoRouterError(`Network error talking to ${url}: ${message}`);
    } finally {
      clearTimeout(timer);
    }
  }
}
