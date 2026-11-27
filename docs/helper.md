# Official setup helper

This monorepo documents and wraps [`@atmorouter/helper`](https://www.npmjs.com/package/@atmorouter/helper). It does **not** vendor or reimplement that package. The helper is published independently on npm; its current documented release is **0.2.4** and it requires **Node.js 22 or newer**.

Full official docs: [atmorouter.dev/docs/helper](https://atmorouter.dev/docs/helper).

## Keep the key in the environment

```bash
export ATMOROUTER_API_KEY="ar-xxxxxxxx"
npx @atmorouter/helper@0.2.4 check-key
```

The helper does not accept a key as a command-line argument, and it does not print or write your key. `check-key` sends an empty Chat Completions body. A valid key is rejected with HTTP 400 “model is required” (nothing is billed). A rejected key returns 401. A 429 is inconclusive — wait and try later.

## Commands worth knowing

```bash
npx @atmorouter/helper@0.2.4 --help
npx @atmorouter/helper@0.2.4 targets
npx @atmorouter/helper@0.2.4 models --search claude
npx @atmorouter/helper@0.2.4 configure --target claude --model cc/claude-sonnet-5-5
npx @atmorouter/helper@0.2.4 configure --target claude --model cc/claude-sonnet-5-5 --write
```

Configuration files are written only after confirmation, or with `--write --yes`. Existing JSON or YAML is merged and a timestamped `.atmorouter-backup-*` copy is kept.

## What the helper already covers

Automatic configuration (it merges JSON or YAML):

- `claude` — Claude Code (`~/.claude/settings.json`)
- `opencode`
- `omp` — Oh My Pi (`~/.omp/agent/models.yml`)
- `continue` — Continue (`~/.continue/config.yaml`; set `ATMOROUTER_API_KEY` in `~/.continue/.env` yourself)

Guided IDE setup (it prints steps; you enter the key in the client):

- `cursor`, `vscode` (Copilot Chat custom endpoint), `cline`, `roo`

Printed shell snippets: `openai`, `anthropic`.

Codex: the public gateway does not implement `/v1/responses`. The helper can start a **local** bridge that translates a limited Responses subset to Chat Completions. Previewing `configure --target codex` does not start a server. See the official helper docs before you use `npx @atmorouter/helper@0.2.4 bridge` or `codex`.

`antigravity` is documented as unsupported.

## After you configure a client

The helper does not create or change [price budgets](https://atmorouter.dev/docs/budgets). Set those in the dashboard if you want a floor on rates. Honor `Retry-After` on 429 responses; do not raise budget caps automatically.
