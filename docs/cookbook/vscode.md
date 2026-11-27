# VS Code (Copilot Chat custom endpoint)

The official helper prints the current UI steps:

```bash
npx @atmorouter/helper@0.2.4 configure --target vscode
```

In VS Code Copilot Chat, use **Manage Language Models → Add Models → Custom Endpoint**. The older “OpenAI Compatible” setting is deprecated.

- Base URL: `https://atmorouter.dev/v1`
- API key: your `ar-` key, entered in the editor — not in a committed settings file
- Model ID: an exact id from <https://atmorouter.dev/models>

A VS Code / Open VSX extension that stores the key in Secret Storage and lists live models also lives in this monorepo under `integrations/vscode`. It is not published to the marketplaces until that step is separately approved.
