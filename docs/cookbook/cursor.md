# Cursor

The official helper prints the current UI steps (`npx @atmorouter/helper@0.2.4 configure --target cursor`). Cursor custom keys apply to Chat, not Tab completion.

Typical settings (wording in the UI can change):

1. Open Cursor Settings → Models.
2. Add a model whose ID you copied from <https://atmorouter.dev/models> (for example `zai/glm-5.3` or `cc/claude-sonnet-5-5`).
3. Override the OpenAI base URL to `https://atmorouter.dev/v1`.
4. Paste your `ar-` key in Cursor's own credential field. Do not commit it.

You can also export the OpenAI-compatible variables in a terminal that launches Cursor, but a GUI-started editor will not see them:

```bash
export OPENAI_API_KEY="$ATMOROUTER_API_KEY"
export OPENAI_BASE_URL="https://atmorouter.dev/v1"
```
