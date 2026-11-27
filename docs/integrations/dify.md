# Dify

Dify already ships an official **OpenAI-API-compatible** model provider ([`langgenius/openai_api_compatible`](https://marketplace.dify.ai/plugin/langgenius/openai_api_compatible)). You can point it at AtmoRouter today.

## Use the official compatible provider

1. Install the OpenAI-API-compatible plugin if it is not already present.
2. Add a model with:
   - API base: `https://atmorouter.dev/v1`
   - API key: your `ar-` key
   - Model name: an exact id from <https://atmorouter.dev/models>

## Branded plugin

This monorepo contains `integrations/dify`, a model-provider plugin that can preload AtmoRouter catalog IDs. You can package a local `.difypkg` and sideload it on a self-hosted Dify instance.

Listing it on the Dify Marketplace is a separate step: package, validate with the [marketplace toolkit](https://github.com/langgenius/dify-marketplace-toolkit), and open a pull request to [`langgenius/dify-plugins`](https://github.com/langgenius/dify-plugins). That PR is **not** opened from everyday work on this repo.
