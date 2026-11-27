# @atmorouter/sdk

TypeScript client for the [AtmoRouter](https://atmorouter.dev) gateway.

- OpenAI-compatible base URL: `https://atmorouter.dev/v1`
- Public catalog: `listModels()` calls `GET /v1/models` and does not need a key
- Chat Completions and Anthropic Messages helpers require an `ar-` key
- `checkKey()` validates a key without running a model (HTTP 400 “model is required”)

This package is developed in the monorepo. It is not published to npm until that step is separately approved.

```ts
import { AtmoRouter } from "@atmorouter/sdk";

const client = new AtmoRouter(); // reads ATMOROUTER_API_KEY when present
const models = await client.listModels();
const claude = await client.findModels("claude-sonnet-5-5");
```

Always use model IDs from the live catalog. Do not assume a short name without a family prefix.
