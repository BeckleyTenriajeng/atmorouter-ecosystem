import type {
  IDataObject,
  IExecuteFunctions,
  ILoadOptionsFunctions,
  INodeExecutionData,
  INodePropertyOptions,
  INodeType,
  INodeTypeDescription,
} from "n8n-workflow";
import { NodeConnectionTypes, NodeOperationError } from "n8n-workflow";

export class AtmoRouter implements INodeType {
  description: INodeTypeDescription = {
    displayName: "AtmoRouter",
    name: "atmoRouter",
    icon: "file:atmorouter.svg",
    group: ["transform"],
    version: 1,
    description: "Call the AtmoRouter OpenAI-compatible gateway",
    defaults: { name: "AtmoRouter" },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: "atmoRouterApi", required: true }],
    properties: [
      {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        options: [
          { name: "List Models", value: "listModels", action: "List catalog models" },
          { name: "Chat Completions", value: "chat", action: "Create a chat completion" },
        ],
        default: "chat",
      },
      {
        displayName: "Model",
        name: "model",
        type: "options",
        typeOptions: { loadOptionsMethod: "getModels" },
        default: "",
        description: "Exact catalog model id from GET /v1/models. Confirm the id is still listed.",
        displayOptions: { show: { operation: ["chat"] } },
      },
      {
        displayName: "Prompt",
        name: "prompt",
        type: "string",
        typeOptions: { rows: 4 },
        default: "",
        required: true,
        displayOptions: { show: { operation: ["chat"] } },
      },
      {
        displayName: "System Message",
        name: "system",
        type: "string",
        default: "",
        displayOptions: { show: { operation: ["chat"] } },
      },
    ],
  };

  methods = {
    loadOptions: {
      async getModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
        const response = (await this.helpers.requestWithAuthentication.call(this, "atmoRouterApi", {
          method: "GET",
          url: "/models",
          json: true,
        })) as { data?: Array<{ id?: string }> };
        const models = Array.isArray(response?.data) ? response.data : [];
        return models
          .map((model) => model.id)
          .filter((id): id is string => Boolean(id))
          .sort()
          .map((id) => ({ name: id, value: id }));
      },
    },
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const operation = this.getNodeParameter("operation", 0) as string;
    const returnData: INodeExecutionData[] = [];

    for (let i = 0; i < items.length; i++) {
      if (operation === "listModels") {
        const response = (await this.helpers.requestWithAuthentication.call(this, "atmoRouterApi", {
          method: "GET",
          url: "/models",
          json: true,
        })) as IDataObject;
        returnData.push({ json: response, pairedItem: { item: i } });
        continue;
      }

      if (operation === "chat") {
        const model = this.getNodeParameter("model", i) as string;
        const prompt = this.getNodeParameter("prompt", i) as string;
        const system = this.getNodeParameter("system", i) as string;
        if (!model) {
          throw new NodeOperationError(
            this.getNode(),
            "Select a model id from the live catalog (family/model).",
            { itemIndex: i },
          );
        }
        const messages: IDataObject[] = [];
        if (system.trim()) messages.push({ role: "system", content: system });
        messages.push({ role: "user", content: prompt });
        const response = (await this.helpers.requestWithAuthentication.call(this, "atmoRouterApi", {
          method: "POST",
          url: "/chat/completions",
          json: true,
          body: { model, messages },
        })) as IDataObject;
        returnData.push({ json: response, pairedItem: { item: i } });
        continue;
      }

      throw new NodeOperationError(this.getNode(), `Unknown operation ${operation}`, { itemIndex: i });
    }

    return [returnData];
  }
}
