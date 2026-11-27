# n8n

You do **not** need a custom node to call AtmoRouter from n8n. The built-in **OpenAI** credential already has a Base URL field.

## Use the built-in OpenAI credential

1. In n8n: Credentials → Add credential → OpenAI.
2. API Key: your AtmoRouter `ar-` key.
3. Organization ID: leave empty.
4. Base URL: `https://atmorouter.dev/v1`
5. Save. n8n tests the credential with `GET {base}/models`, which AtmoRouter serves (the public list does not require a key).

Attach that credential to **OpenAI Chat Model** (for an AI Agent or Basic LLM Chain), **Embeddings OpenAI**, or the OpenAI node. If the model dropdown is awkward, switch the model field to ID and paste an exact id from <https://atmorouter.dev/models>.

Tool calling depends on the model, not on n8n. Confirm the model you pick supports the features your workflow needs.

## Branded community node

This monorepo also contains `integrations/n8n` (`n8n-nodes-atmorouter`) so “AtmoRouter” can appear in the node panel with a preset catalog. That package is **not** published to npm and **not** submitted to the n8n Creator Portal until that step is separately approved.

- Self-hosted n8n can install a community node from npm once it is published, even before verification.
- n8n Cloud only offers **verified** community nodes. Verification requires a GitHub Actions provenance publish and a Creator Portal review (often up to four weeks).

Until then, use the built-in OpenAI credential above.
