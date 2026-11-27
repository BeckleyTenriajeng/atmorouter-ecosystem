import type { KeyCheckResult, Model } from "@atmorouter/sdk";

export const DEFAULT_BASE_URL = "https://atmorouter.dev/v1";
export const DASHBOARD_USAGE_URL = "https://atmorouter.dev/dashboard/usage";
export const CATALOG_URL = "https://atmorouter.dev/models";
export const HELPER_DOCS_URL = "https://atmorouter.dev/docs/helper";
export const HELPER_PACKAGE = "@atmorouter/helper@0.2.4";
export const SECRET_KEY = "atmorouter.apiKey";

export interface SetupTarget {
  id: string;
  label: string;
  command: string;
  notes: string;
}

export const SETUP_TARGETS: SetupTarget[] = [
  {
    id: "claude",
    label: "Claude Code",
    command: `npx ${HELPER_PACKAGE} configure --target claude --model MODEL_ID`,
    notes: "The helper writes the base URL and model only. Also export ANTHROPIC_AUTH_TOKEN from ATMOROUTER_API_KEY before launching claude. ANTHROPIC_BASE_URL is https://atmorouter.dev (no /v1).",
  },
  {
    id: "continue",
    label: "Continue",
    command: `npx ${HELPER_PACKAGE} configure --target continue --model MODEL_ID`,
    notes: "The helper writes a secret reference in ~/.continue/config.yaml. Put ATMOROUTER_API_KEY in ~/.continue/.env yourself.",
  },
  {
    id: "cursor",
    label: "Cursor",
    command: `npx ${HELPER_PACKAGE} configure --target cursor`,
    notes: "Guided UI steps. Custom keys apply to Chat, not Tab completion. Base URL: https://atmorouter.dev/v1.",
  },
  {
    id: "vscode",
    label: "VS Code Copilot Chat",
    command: `npx ${HELPER_PACKAGE} configure --target vscode`,
    notes: "In Copilot Chat use Manage Language Models → Add Models → Custom Endpoint. Base URL: https://atmorouter.dev/v1. Enter the key in the editor, not in settings.json.",
  },
  {
    id: "cline",
    label: "Cline",
    command: `npx ${HELPER_PACKAGE} configure --target cline`,
    notes: "Choose the OpenAI Compatible provider. Base URL: https://atmorouter.dev/v1. Pick a catalog model that supports tool use.",
  },
  {
    id: "roo",
    label: "Roo Code",
    command: `npx ${HELPER_PACKAGE} configure --target roo`,
    notes: "Choose OpenAI Compatible. Roo requires native tool calling from the model.",
  },
];

export function renderSetupCommand(target: SetupTarget, modelId: string): string {
  const id = modelId.trim() || "MODEL_ID";
  return target.command.replaceAll("MODEL_ID", id);
}

export function formatModelLabel(model: Model): string {
  const input = model.pricing?.input;
  const output = model.pricing?.output;
  const price =
    input != null && output != null ? `  ·  in $${input}/M  out $${output}/M` : "";
  const family = model.family ? `${model.family}  ·  ` : "";
  return `${family}${model.id}${price}`;
}

export function formatModelDetail(model: Model): string | undefined {
  const parts: string[] = [];
  if (model.context_length) parts.push(`ctx ${model.context_length}`);
  if (model.modality) parts.push(model.modality);
  return parts.length ? parts.join("  ·  ") : undefined;
}

export function statusBarText(hasKey: boolean, modelId: string): string {
  if (!hasKey) return "AtmoRouter: set API key";
  if (modelId.trim()) return `AtmoRouter: ${modelId.trim()}`;
  return "AtmoRouter: pick model";
}

export function describeKeyCheck(result: KeyCheckResult): { ok: boolean; message: string } {
  if (result.ok) {
    return { ok: true, message: `Key accepted (HTTP ${result.status}, no inference billed).` };
  }
  if (result.reason === "rejected") {
    return { ok: false, message: `Key rejected (HTTP ${result.status}). Use an ar- key from the AtmoRouter dashboard.` };
  }
  return {
    ok: false,
    message: `Key check inconclusive (HTTP ${result.status}). ${result.detail}`,
  };
}

export function looksLikeAtmoKey(value: string): boolean {
  return value.trim().startsWith("ar-") && value.trim().length > 6;
}

export const DASHBOARD_BALANCE_NOTE =
  "Balance and request history live in the AtmoRouter dashboard and require a login session. An ar- inference key cannot read /api/dashboard/balance.";
