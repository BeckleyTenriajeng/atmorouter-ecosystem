# Codex CLI (local Responses bridge)

The public AtmoRouter gateway does not implement `/v1/responses`. The official helper can start a **local** bridge that translates a limited Responses subset to Chat Completions.

```bash
export ATMOROUTER_API_KEY="ar-xxxxxxxx"

# Print setup instructions only (does not start a server)
npx @atmorouter/helper@0.2.4 configure --target codex --model zai/glm-5.3

# Launch your installed Codex CLI with a temporary localhost bridge
npx @atmorouter/helper@0.2.4 codex --model zai/glm-5.3
```

Read the [official helper docs](https://atmorouter.dev/docs/helper) before you use the bridge. Unsupported Responses features are rejected. Calls are billed normally to your AtmoRouter key. Confirm the model ID in the [live catalog](https://atmorouter.dev/models).
