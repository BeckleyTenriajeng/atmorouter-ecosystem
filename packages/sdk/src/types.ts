export const DEFAULT_BASE_URL = "https://atmorouter.dev/v1";
export const DEFAULT_USER_AGENT = "AtmoRouter-SDK/0.1.0 (+https://github.com/BeckleyTenriajeng/atmorouter-ecosystem)";

export interface PriceTier {
  providers?: number;
  input_price?: number;
  output_price?: number;
}

export interface ModelPricing {
  input?: number;
  output?: number;
  cached_input?: number;
}

export interface Model {
  id: string;
  object?: string;
  owned_by?: string;
  family?: string;
  context_length?: number;
  max_output_tokens?: number;
  modality?: string;
  pricing?: ModelPricing;
  price_tiers?: PriceTier[];
  pricing_updated_at?: string;
  supports_cache?: boolean;
}

export interface ListModelsResponse {
  object?: string;
  data: Model[];
}

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  name?: string;
  tool_call_id?: string;
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
  [key: string]: unknown;
}

export interface ChatCompletionChoice {
  index?: number;
  finish_reason?: string | null;
  message: ChatMessage;
}

export interface CompletionUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
}

export interface ChatCompletion {
  id?: string;
  object?: string;
  model?: string;
  choices: ChatCompletionChoice[];
  usage?: CompletionUsage;
}

export interface AnthropicMessageContent {
  type: string;
  text?: string;
  [key: string]: unknown;
}

export interface MessagesRequest {
  model: string;
  max_tokens: number;
  messages: Array<{ role: "user" | "assistant"; content: string | AnthropicMessageContent[] }>;
  system?: string;
  temperature?: number;
  stream?: boolean;
  [key: string]: unknown;
}

export interface MessagesResponse {
  id?: string;
  type?: string;
  role?: string;
  model?: string;
  content: AnthropicMessageContent[];
  stop_reason?: string | null;
  usage?: Record<string, unknown>;
}

export type KeyCheckResult =
  | { ok: true; status: number; reason: "accepted" }
  | { ok: false; status: number; reason: "rejected" | "inconclusive"; detail: string };

export interface ClientOptions {
  /** OpenAI-compatible base, including `/v1`. */
  baseUrl?: string;
  /** Inference key (`ar-…`). Defaults to `ATMOROUTER_API_KEY`. */
  apiKey?: string;
  timeoutMs?: number;
  userAgent?: string;
  fetch?: typeof fetch;
}
