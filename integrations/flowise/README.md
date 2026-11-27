# Flowise reference node

The official [FlowiseAI/Flowise](https://github.com/FlowiseAI/Flowise) repository has been archived since 13 August 2026. Maintainers are not reviewing pull requests ([announcement](https://github.com/FlowiseAI/Flowise/discussions/6727)). **Do not open a PR upstream.**

## Recommended setup (no custom node)

On a still-running Flowise instance or a community fork, use the built-in **Chat Models → OpenAI Custom Model** node:

1. Credential: paste your AtmoRouter `ar-` key into the OpenAI API key field.
2. Base Path: `https://atmorouter.dev/v1`
3. Model Name: an exact id from <https://atmorouter.dev/models>, for example `zai/glm-5.3`.

The longer guide is in [docs/integrations/flowise.md](../../docs/integrations/flowise.md).

## This folder

`nodes/ChatAtmoRouter` is a reference implementation with AtmoRouter defaults, for people who maintain a private fork. Copy it into `packages/components/nodes/chatmodels/` of the fork and hook it up the same way `ChatOpenAICustom` is hooked up (including the fork's `ChatOpenAI` constructor and credential helper). This package is not a marketplace plugin.

## License

MIT
