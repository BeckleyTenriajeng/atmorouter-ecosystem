# n8n-nodes-atmorouter

Community node that adds an **AtmoRouter** credential and a small node (list models, chat completions) to n8n.

You do not need this package to use AtmoRouter in n8n. The built-in OpenAI credential already accepts Base URL `https://atmorouter.dev/v1` and an `ar-` key. This node exists so “AtmoRouter” is discoverable and the catalog can be listed from `GET /v1/models`.

This package is **not** published to npm and **not** submitted to the n8n Creator Portal in this repository's normal workflow. n8n Cloud only shows verified community nodes.

Model IDs must be copied from the [live catalog](https://atmorouter.dev/models).

## License

MIT
