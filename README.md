# AtmoRouter Ecosystem

Open-source SDK, CLI, editor and workflow integrations, and setup docs for [AtmoRouter](https://atmorouter.dev) — an OpenAI-compatible and Anthropic-compatible AI gateway.

This repository is the single home for AtmoRouter client tooling. It is maintained by the AtmoRouter team and licensed under MIT.

> **Disclosure.** [AtmoRouter](https://atmorouter.dev) is a third-party, pay-as-you-go API gateway. It is not affiliated with, endorsed by, or a product of OpenAI, Anthropic, Google, or any model provider named in the catalog. Product names are trademarks of their owners.

## What AtmoRouter is

- OpenAI-compatible endpoint: `https://atmorouter.dev/v1` (`/chat/completions`, `/models`, …)
- Anthropic Messages endpoint: `https://atmorouter.dev` (the official Anthropic SDK appends `/v1/messages` — do not add `/v1` to `ANTHROPIC_BASE_URL`)
- Public model catalog (no API key required): [`GET /v1/models`](https://atmorouter.dev/v1/models) and the [models page](https://atmorouter.dev/models)
- API keys use the `ar-` prefix, created under [Dashboard → API Keys](https://atmorouter.dev). Usage is billed from a prepaid balance.

Always copy model IDs from the live catalog. IDs use a `family/model` form, for example `cc/claude-sonnet-5-5` or `zai/glm-5.3`. Short names without a prefix are not valid.

## Quick start

The official setup helper is already published as [`@atmorouter/helper`](https://www.npmjs.com/package/@atmorouter/helper) (requires Node.js 22+). This monorepo **wraps and documents** that helper; it does not reimplement it.

```bash
# Keep the key in your environment. The helper does not print or write it.
export ATMOROUTER_API_KEY="ar-xxxxxxxx"

npx @atmorouter/helper@0.2.4 check-key
npx @atmorouter/helper@0.2.4 models --search claude
npx @atmorouter/helper@0.2.4 configure --target claude --model cc/claude-sonnet-5-5
```

See [docs/helper.md](docs/helper.md) and the [official helper docs](https://atmorouter.dev/docs/helper).

Smoke-test the OpenAI-compatible API (this is a paid request once it succeeds):

```bash
curl https://atmorouter.dev/v1/chat/completions \
  -H "Authorization: Bearer $ATMOROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "zai/glm-5.3-flash",
    "messages": [{"role": "user", "content": "Reply with the single word: pong"}]
  }'
```

## Repository layout

| Path | Status | What it is |
|---|---|---|
| [`packages/sdk`](packages/sdk) | Ready | TypeScript SDK for the gateway |
| [`packages/cli`](packages/cli) | Ready | Thin MIT CLI (`models`, `check-key`) |
| [`integrations/vscode`](integrations/vscode) | Ready (local .vsix, not published) | VS Code / Open VSX extension (not yet published to the marketplaces) |
| [`integrations/n8n`](integrations/n8n) | Ready (not published) | Community node (not submitted for n8n verification) |
| [`integrations/dify`](integrations/dify) | Ready (local .difypkg, not submitted) | Model-provider plugin (not submitted to the Dify Marketplace) |
| [`integrations/hermes`](integrations/hermes) | Ready | Hermes Agent model-provider plugin |
| [`integrations/flowise`](integrations/flowise) | Ready | Docs plus a reference node for community forks |
| [`tools/price-tracker`](tools/price-tracker) | Ready | Weekly public-API price snapshot vs OpenRouter |
| [`examples/askcode`](examples/askcode) | Ready | Single-file semantic code-search CLI |
| [`docs/`](docs) | Ready | Cookbook, Claude Code guide, helper notes, gateway picker |

The packages above are built from source in this repository. The SDK, CLI, and n8n node are not published to npm yet. The VS Code extension and Dify plugin have local packages only and are not on the public marketplaces.

## Configure your tools

Copy-paste configs and official-helper commands for Cursor, VS Code, Cline, Roo, Continue, Claude Code, Aider, Open WebUI, SillyTavern, OpenCode, and Codex live in the [cookbook](docs/cookbook/README.md). The [Claude Code guide](docs/claude-code.md) is the longer walkthrough.

A built-in OpenAI-compatible credential is enough for [n8n](docs/integrations/n8n.md), [Dify](docs/integrations/dify.md), and [Flowise](docs/integrations/flowise.md) today. Branded plugins in this repo are for discoverability and a pre-filled catalog.

## From source

```bash
pnpm install
pnpm --filter @atmorouter/sdk build
pnpm --filter @atmorouter/cli build
pnpm --filter @atmorouter/cli exec atmorouter models --search claude
```

## Development

```bash
# Node 20+ (Node 22+ if you also run the official helper)
pnpm install
pnpm build
pnpm test
pnpm lint
```

Python tools (price tracker, Hermes plugin, examples) use Python 3.9+ and the standard library unless a package says otherwise.

Do not publish packages from a local machine as part of everyday development. npm, the VS Code Marketplace, Open VSX, the n8n Creator Portal, and the Dify Marketplace each have their own review or trusted-publishing steps.

## Docs

- [AtmoRouter docs](https://atmorouter.dev/docs)
- [Setup helper](https://atmorouter.dev/docs/helper)
- [API reference](https://atmorouter.dev/docs/api/reference)
- [Compatibility](https://atmorouter.dev/docs/compatibility)
- [Billing](https://atmorouter.dev/docs/billing)
- [Budgets](https://atmorouter.dev/docs/budgets)
- [Errors and retries](https://atmorouter.dev/docs/errors)
- [Management API](https://atmorouter.dev/docs/management-api) — dashboard balance and usage require a login session, not an `ar-` inference key

## License

[MIT](LICENSE)

## Publishing

See [PUBLISHING.md](PUBLISHING.md) for npm, VS Marketplace, Open VSX, n8n, and Dify release steps.
