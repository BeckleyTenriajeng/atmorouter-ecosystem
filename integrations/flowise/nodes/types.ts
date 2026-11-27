/** Minimal Flowise-like shapes so this reference node typechecks without the archived monorepo. */
export interface INodeParams {
  label: string;
  name: string;
  type: string;
  default?: unknown;
  optional?: boolean;
  additionalParams?: boolean;
  description?: string;
  placeholder?: string;
  step?: number;
}

export interface INodeData {
  inputs?: Record<string, unknown>;
}

export interface ChatOpenAIConfig {
  modelName: string;
  openAIApiKey?: string;
  apiKey?: string;
  temperature?: number;
  streaming?: boolean;
  configuration?: { baseURL?: string; defaultHeaders?: unknown };
}

export interface INode {
  label: string;
  name: string;
  version: number;
  type: string;
  icon?: string;
  category: string;
  description: string;
  baseClasses: string[];
  inputs: INodeParams[];
  init(nodeData: INodeData, extra?: unknown, options?: { credential?: string }): Promise<unknown> | unknown;
}

export const DEFAULT_BASE_URL = "https://atmorouter.dev/v1";
