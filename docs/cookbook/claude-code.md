# Claude Code

AtmoRouter speaks the Anthropic Messages API natively. Prefer the official helper over a hand-written shell profile — and do not append your API key to `~/.bashrc`.

The longer walkthrough is in [docs/claude-code.md](../claude-code.md).

```bash
export ATMOROUTER_API_KEY="ar-xxxxxxxx"

npx @atmorouter/helper@0.2.4 configure --target claude --model cc/claude-sonnet-5-5
npx @atmorouter/helper@0.2.4 configure --target claude --model cc/claude-sonnet-5-5 --write
export ANTHROPIC_AUTH_TOKEN="$ATMOROUTER_API_KEY"
claude
```

`ANTHROPIC_BASE_URL` must be `https://atmorouter.dev` with **no** `/v1`. Confirm the model ID in the [live catalog](https://atmorouter.dev/models).
