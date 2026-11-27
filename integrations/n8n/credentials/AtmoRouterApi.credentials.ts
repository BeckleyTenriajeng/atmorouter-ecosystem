import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from "n8n-workflow";

export class AtmoRouterApi implements ICredentialType {
  name = "atmoRouterApi";
  displayName = "AtmoRouter API";
  documentationUrl = "https://atmorouter.dev/docs";
  properties: INodeProperties[] = [
    {
      displayName: "API Key",
      name: "apiKey",
      type: "string",
      typeOptions: { password: true },
      required: true,
      default: "",
      description: "AtmoRouter inference key (ar- prefix). Create one in the dashboard.",
    },
    {
      displayName: "Base URL",
      name: "url",
      type: "string",
      default: "https://atmorouter.dev/v1",
      description: "OpenAI-compatible base URL, including /v1.",
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: "generic",
    properties: {
      headers: {
        Authorization: "=Bearer {{$credentials.apiKey}}",
        "User-Agent": "n8n-nodes-atmorouter/0.1.0",
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: "={{$credentials.url}}",
      url: "/models",
    },
  };
}
