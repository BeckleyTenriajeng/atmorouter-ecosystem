# AtmoRouter cookbook

Copy-paste configs for pointing common AI tools at [AtmoRouter](https://atmorouter.dev).

Most integrations are a base URL and an `ar-` key. Prefer the official [`@atmorouter/helper`](../helper.md) when a target is listed there — it previews and backs up settings instead of asking you to paste a key into a dotfile.

| Guide | Tool | Helper target |
|---|---|---|
| [claude-code](claude-code.md) | Claude Code | `claude` (automatic) |
| [cursor](cursor.md) | Cursor | `cursor` (guided) |
| [vscode](vscode.md) | VS Code Copilot Chat | `vscode` (guided) |
| [cline](cline.md) | Cline | `cline` (guided) |
| [roo-code](roo-code.md) | Roo Code | `roo` (guided) |
| [continue](continue.md) | Continue | `continue` (automatic) |
| [aider](aider.md) | Aider | — |
| [open-webui](open-webui.md) | Open WebUI | — |
| [sillytavern](sillytavern.md) | SillyTavern | — |
| [opencode](opencode.md) | OpenCode | `opencode` (automatic) |
| [codex](codex.md) | Codex CLI | `codex` (local bridge) |
| [examples](examples.md) | curl / Python / Node | — |

## The two endpoints

```bash
# OpenAI-compatible (note the /v1)
export OPENAI_BASE_URL="https://atmorouter.dev/v1"
export OPENAI_API_KEY="$ATMOROUTER_API_KEY"

# Anthropic Messages (no /v1 — the SDK appends it)
export ANTHROPIC_BASE_URL="https://atmorouter.dev"
export ANTHROPIC_AUTH_TOKEN="$ATMOROUTER_API_KEY"
```

- Key format: `ar-…` from [Dashboard → API Keys](https://atmorouter.dev)
- Model list and live per-model pricing: <https://atmorouter.dev/models>
- Model IDs use the `family/model` form shown in the catalog. Confirm an ID is still listed before you use it.

## Verify the OpenAI-compatible endpoint

This request is billed if it succeeds. `zai/glm-5.3-flash` was listed in the public catalog when this guide was written; re-check if the call returns a model error.

```bash
curl https://atmorouter.dev/v1/chat/completions \
  -H "Authorization: Bearer $ATMOROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "zai/glm-5.3-flash",
    "messages": [{"role": "user", "content": "Say hello in one word."}]
  }'
```
