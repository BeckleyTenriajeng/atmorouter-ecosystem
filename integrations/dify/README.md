# AtmoRouter plugin for Dify

A model-provider plugin that points Dify at the [AtmoRouter](https://atmorouter.dev) OpenAI-compatible endpoint.

Source repository: https://github.com/BeckleyTenriajeng/atmorouter-ecosystem (this plugin lives in `integrations/dify`).

Dify already ships [`langgenius/openai_api_compatible`](https://marketplace.dify.ai/plugin/langgenius/openai_api_compatible). You can use that official plugin today with:

- API Base URL: `https://atmorouter.dev/v1`
- API Key: your `ar-` key
- Model Name: an exact id from <https://atmorouter.dev/models>

This branded plugin pre-fills that base URL and documents AtmoRouter catalog IDs.

## Setup

1. Package the plugin (from the monorepo root, with the official Dify plugin CLI):

   ```bash
   dify plugin package ./integrations/dify
   ```

2. In a self-hosted Dify instance, open **Plugins → Install Plugin → Local file** and upload the `.difypkg`.
3. Add an AtmoRouter model. Keep the default API Base URL `https://atmorouter.dev/v1`, paste your `ar-` key, and enter an exact catalog model id (for example `zai/glm-5.3` or `cc/claude-sonnet-5-5`). Confirm the id is still listed at https://atmorouter.dev/models.

This repository does not submit the plugin to the Dify Marketplace as part of everyday work. The `author` field is `BeckleyTenriajeng`, which must match the GitHub handle used if a Marketplace PR is opened later. Replace the `contact` email in `manifest.yaml` with a monitored address before submitting.

## License

MIT
