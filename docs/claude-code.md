# Run Claude Code through AtmoRouter

Point [Claude Code](https://code.claude.com) at [AtmoRouter](https://atmorouter.dev) so it uses the Anthropic Messages API on the gateway instead of Anthropic's official API endpoint.

> **Disclosure.** AtmoRouter is a third-party gateway. It is not affiliated with, endorsed by, or a product of Anthropic. Claude and Claude Code are trademarks of Anthropic. You need an AtmoRouter account, an `ar-` API key, and a prepaid balance (see [Billing](https://atmorouter.dev/docs/billing)).

## Quick start

The official setup helper is `@atmorouter/helper` ([docs](https://atmorouter.dev/docs/helper)). It requires Node.js 22 or newer. It previews changes, merges existing JSON settings, and writes a timestamped `.atmorouter-backup-*` copy. It does not print or save your API key.

```bash
export ATMOROUTER_API_KEY="ar-xxxxxxxx"

npx @atmorouter/helper@0.2.4 check-key
npx @atmorouter/helper@0.2.4 configure --target claude --model cc/claude-sonnet-5-5
npx @atmorouter/helper@0.2.4 configure --target claude --model cc/claude-sonnet-5-5 --write
```

The helper writes the base URL and model IDs only. Before launching Claude Code, point its auth token at the same key:

```bash
export ANTHROPIC_AUTH_TOKEN="$ATMOROUTER_API_KEY"
claude
```

Confirm current Claude IDs with `npx @atmorouter/helper@0.2.4 models --search claude` or the [live catalog](https://atmorouter.dev/models). IDs that have been listed include `cc/claude-sonnet-5-5`, `cc/claude-opus-5-5`, and `cc/claude-haiku-5-5` — always re-check before you depend on one.

Optionally open [Dashboard → Budgets](https://atmorouter.dev/dashboard/budgets) to set rate limits. The helper does not create or change budgets.

`check-key` posts an empty body to `/v1/chat/completions`. HTTP 400 with “model is required” means the key was accepted; nothing is billed. HTTP 401 means the key was rejected. A 429 is inconclusive — wait and try later.

## Manual setup

Claude Code speaks the Anthropic Messages API. AtmoRouter exposes `POST https://atmorouter.dev/v1/messages`. Set the **bare host** as `ANTHROPIC_BASE_URL` (Claude Code appends `/v1/messages`). Use `ANTHROPIC_AUTH_TOKEN` so the key is sent as `Authorization: Bearer …`.

The helper sets `ANTHROPIC_MODEL` and the Opus, Sonnet, and Haiku defaults to whichever single ID you pass to `--model`. To give Claude Code a different model per tier, write the settings yourself, using IDs you have just confirmed in the catalog:

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "https://atmorouter.dev",
    "ANTHROPIC_MODEL": "cc/claude-sonnet-5-5",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "cc/claude-sonnet-5-5",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "cc/claude-opus-5-5",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "cc/claude-haiku-5-5"
  }
}
```

Do not put the API key in this file if you can keep it in the environment instead. If you do store it, use `ANTHROPIC_AUTH_TOKEN` and do not commit the file. On POSIX, prefer mode `0600`. If a settings-file `env` block and a shell export set the same variable, the settings-file value wins.

File locations:

- macOS / Linux: `~/.claude/settings.json`
- Windows: `%USERPROFILE%\.claude\settings.json`

### macOS / Linux (current session)

```bash
export ANTHROPIC_BASE_URL="https://atmorouter.dev"
export ANTHROPIC_AUTH_TOKEN="$ATMOROUTER_API_KEY"
export ANTHROPIC_MODEL="cc/claude-sonnet-5-5"
export ANTHROPIC_DEFAULT_SONNET_MODEL="cc/claude-sonnet-5-5"
export ANTHROPIC_DEFAULT_OPUS_MODEL="cc/claude-opus-5-5"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="cc/claude-haiku-5-5"
claude
```

To persist across new terminals, add the same lines to `~/.zshrc` or `~/.bashrc`. An editor started from the Dock or a launcher will not see shell exports; use `settings.json` for that.

### Windows (PowerShell, current session)

```powershell
$env:ANTHROPIC_BASE_URL = "https://atmorouter.dev"
$env:ANTHROPIC_AUTH_TOKEN = $env:ATMOROUTER_API_KEY
$env:ANTHROPIC_MODEL = "cc/claude-sonnet-5-5"
$env:ANTHROPIC_DEFAULT_SONNET_MODEL = "cc/claude-sonnet-5-5"
$env:ANTHROPIC_DEFAULT_OPUS_MODEL = "cc/claude-opus-5-5"
$env:ANTHROPIC_DEFAULT_HAIKU_MODEL = "cc/claude-haiku-5-5"
claude
```

## Smoke-test the Messages API

`max_tokens` is required. This call is billed if it succeeds.

```bash
curl -sS https://atmorouter.dev/v1/messages \
  -H "Authorization: Bearer $ATMOROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "cc/claude-haiku-5-5",
    "max_tokens": 32,
    "messages": [{"role": "user", "content": "Reply with the single word: pong"}]
  }'
```

Non-streaming responses include an `X-Atmorouter-Cost` header with the amount deducted for that request.

## Troubleshooting

| Symptom | What to try |
|---|---|
| Claude Code still asks you to log in to Anthropic | `ANTHROPIC_BASE_URL` or `ANTHROPIC_AUTH_TOKEN` is missing in the process that launched `claude`. The helper does not write the key. Export `ANTHROPIC_AUTH_TOKEN` or start `claude` from a shell that has it, then restart the client. |
| Helper says credentials already exist | It will not overwrite an existing `ANTHROPIC_AUTH_TOKEN` or `ANTHROPIC_API_KEY` in `settings.json`. Resolve those keys manually, or restore a backup. |
| Helper refuses the file | Malformed JSON, JSONC, or a non-object `env` field needs a manual merge. The helper leaves the file unchanged. |
| 401 / key rejected | Use an AtmoRouter `ar-` key from Dashboard → API Keys. Run `npx @atmorouter/helper@0.2.4 check-key`. |
| 402 | Balance is empty. Add funds, then retry. Do not keep retrying. |
| 429, 502, 503, or a long pause | Honor `Retry-After` if present. Routing can wait up to 30 seconds for capacity within your budget. See [errors and retries](https://atmorouter.dev/docs/errors). |
| Wrong model | Confirm the ID in the [live catalog](https://atmorouter.dev/models). Do not assume a short name like `claude-sonnet-5-5` without the catalog prefix. |
| Settings file not applied | Claude Code reads env once at startup. Quit and relaunch. Run `/status` to see the base URL in use. |
| Undo a helper write | Stop Claude Code, then restore the timestamped `settings.json.atmorouter-backup-*` file after preserving any later edits. |

Retry only transient failures (`429`, `502`, `503`). Never retry `400`, `401`, `403`, or `404`.

## What this guide is not

- Not an official Anthropic product, and not a substitute for a Claude Pro or Max subscription unless you independently decide the API bill is a better fit.
- Not a promise that a catalog “From” price will be the price of your next request.
- Not a description of where any model is sourced. Use the published model IDs as they appear in the catalog.

## See also

- [Setup helper notes](helper.md)
- [Cookbook: Claude Code](cookbook/claude-code.md)
- [Claude Code: connect to an LLM gateway](https://code.claude.com/docs/en/llm-gateway-connect)
