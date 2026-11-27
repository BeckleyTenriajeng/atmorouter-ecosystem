# AtmoRouter for VS Code

Unofficial-marketplace-ready extension (not published yet) that helps you point VS Code and related clients at the [AtmoRouter](https://atmorouter.dev) gateway.

- Stores your `ar-` API key in **Secret Storage**, never in `settings.json`
- Lists live models from `GET https://atmorouter.dev/v1/models` (no key required)
- Checks a key without running a model or incurring a charge
- Copies the OpenAI-compatible base URL (`https://atmorouter.dev/v1`) and the selected model id
- Hands off client setup to the official [`@atmorouter/helper`](https://www.npmjs.com/package/@atmorouter/helper) package for Claude Code, Continue, Cursor, Copilot Chat, Cline, and Roo

Balance and usage history are **not** fetched with the inference key. The management API requires a dashboard login session, so **AtmoRouter: Open Usage Dashboard** opens the website instead.

This package is not published to the Visual Studio Marketplace or Open VSX until that step is separately approved. You can install a locally built `.vsix` for testing.

## Commands

- AtmoRouter: Set API Key / Clear API Key / Check API Key
- AtmoRouter: Pick Model / Copy Model ID / Copy Base URL
- AtmoRouter: Show Client Setup
- AtmoRouter: Open Usage Dashboard / Open Model Catalog / Open Helper Docs

## License

MIT
