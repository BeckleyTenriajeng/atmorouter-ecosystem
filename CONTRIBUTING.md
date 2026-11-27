# Contributing

Thanks for looking at AtmoRouter's ecosystem repo.

## Ground rules

- Use **live model IDs** from [`GET https://atmorouter.dev/v1/models`](https://atmorouter.dev/v1/models). Never invent a short name, and do not leave examples on retired IDs.
- Do not add free-tier promises or fixed discount percentages. Prices move with capacity. Link the [live catalog](https://atmorouter.dev/models).
- Do not reimplement [`@atmorouter/helper`](https://www.npmjs.com/package/@atmorouter/helper). Document it, wrap it, or call it.
- Never commit API keys, session cookies, or `.env` files. Keys stay in the environment or in an editor's secret storage.
- Keep the official Anthropic base URL as `https://atmorouter.dev` (no trailing `/v1`). The OpenAI-compatible base URL is `https://atmorouter.dev/v1`.

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm lint
```

Each package must build and test green before it is merged. Prefer small, focused pull requests.

## What this repo does not do from a laptop

Publishing to npm, the Visual Studio Marketplace, Open VSX, the n8n Creator Portal, or the Dify Marketplace is a separate, approved step. Do not publish as part of a normal contribution.
