# Flowise

The official [FlowiseAI/Flowise](https://github.com/FlowiseAI/Flowise) repository has been **archived** since 13 August 2026. Maintainers are no longer reviewing pull requests ([announcement](https://github.com/FlowiseAI/Flowise/discussions/6727)). Do not expect a new AtmoRouter node to land upstream.

## Use the built-in OpenAI Custom Model node

On a still-running Flowise instance (or a community fork):

1. Add a **Chat Models → OpenAI Custom Model** node (`ChatOpenAICustom`).
2. Credential: an OpenAI API key field, filled with your AtmoRouter `ar-` key.
3. Base Path: `https://atmorouter.dev/v1`
4. Model Name: an exact id from <https://atmorouter.dev/models>

That is enough for OpenAI-compatible chat. No fork and no custom component are required.

## Reference node in this repo

`integrations/flowise` keeps a small reference node and these docs for people who maintain a private Flowise fork. It is not a marketplace package, and it will not be proposed as a PR to the archived upstream repository.
