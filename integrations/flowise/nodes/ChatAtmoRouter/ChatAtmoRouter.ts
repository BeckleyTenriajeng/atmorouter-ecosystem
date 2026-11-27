import { DEFAULT_BASE_URL, type ChatOpenAIConfig, type INode, type INodeData, type INodeParams } from "../types";

export const ATMOROUTER_BASE_URL = DEFAULT_BASE_URL;

/**
 * Reference Flowise chat-model node.
 *
 * Official Flowise is archived (13 Aug 2026) and no longer accepts PRs.
 * Prefer the built-in "OpenAI Custom Model" node with Base Path
 * https://atmorouter.dev/v1 and a live catalog model id.
 *
 * For community forks: copy this folder under
 * packages/components/nodes/chatmodels/ChatAtmoRouter/ and wire it the same
 * way ChatOpenAICustom is wired, using the fork's ChatOpenAI import.
 */
export function buildChatConfig(nodeData: INodeData, apiKey: string): ChatOpenAIConfig {
  const inputs = nodeData.inputs ?? {};
  const modelName = String(inputs.modelName ?? "").trim();
  const basePath = String(inputs.basepath ?? ATMOROUTER_BASE_URL).trim() || ATMOROUTER_BASE_URL;
  const temperature = inputs.temperature === undefined || inputs.temperature === "" ? 0.7 : Number(inputs.temperature);
  const streaming = inputs.streaming === undefined ? true : Boolean(inputs.streaming);
  return {
    modelName,
    openAIApiKey: apiKey,
    apiKey,
    temperature,
    streaming,
    configuration: { baseURL: basePath },
  };
}

export class ChatAtmoRouter_ChatModels implements INode {
  label = "AtmoRouter";
  name = "chatAtmoRouter";
  version = 1.0;
  type = "ChatAtmoRouter";
  icon = "atmorouter.svg";
  category = "Chat Models";
  description =
    "AtmoRouter OpenAI-compatible chat model. Official Flowise is archived; this is a reference node for forks. Prefer OpenAI Custom Model with Base Path https://atmorouter.dev/v1.";
  baseClasses = [this.type];
  inputs: INodeParams[] = [
    {
      label: "Model Name",
      name: "modelName",
      type: "string",
      placeholder: "zai/glm-5.3",
      description: "Exact id from https://atmorouter.dev/models",
    },
    {
      label: "Temperature",
      name: "temperature",
      type: "number",
      default: 0.7,
      optional: true,
      step: 0.1,
    },
    {
      label: "Streaming",
      name: "streaming",
      type: "boolean",
      default: true,
      optional: true,
      additionalParams: true,
    },
    {
      label: "Base Path",
      name: "basepath",
      type: "string",
      default: ATMOROUTER_BASE_URL,
      optional: true,
      description: "OpenAI-compatible base URL, including /v1.",
      additionalParams: true,
    },
    {
      label: "API Key",
      name: "apiKey",
      type: "password",
      description: "AtmoRouter ar- key. In a real Flowise fork, use a credential instead of a node field.",
    },
  ];

  async init(nodeData: INodeData): Promise<ChatOpenAIConfig> {
    const apiKey = String(nodeData.inputs?.apiKey ?? "");
    const config = buildChatConfig(nodeData, apiKey);
    if (!config.modelName) {
      throw new Error("Set a live AtmoRouter model id, for example zai/glm-5.3.");
    }
    return config;
  }
}

export { ChatAtmoRouter_ChatModels as nodeClass };
