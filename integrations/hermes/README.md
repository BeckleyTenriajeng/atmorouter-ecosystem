# Hermes Agent provider plugin for AtmoRouter

[AtmoRouter](https://atmorouter.dev) model-provider plugin for [Hermes Agent](https://github.com/NousResearch/hermes-agent).

This plugin registers an `atmorouter` provider profile (aliases `atmo`, `atmo-router`) so the setup wizard, key storage, `/model` picker, `hermes doctor` and `--provider atmorouter` work without editing YAML. It is two files: `plugin.yaml` and `__init__.py`. It uses only `providers.register_provider(ProviderProfile)`: no tools, hooks, middleware or core patching.

## Install

This package lives in the monorepo at `integrations/hermes`. Hermes installs a plugin from a local directory:

```bash
git clone https://github.com/BeckleyTenriajeng/atmorouter-ecosystem.git
hermes plugins install ./atmorouter-ecosystem/integrations/hermes --enable
```

Then add your key (create one at https://atmorouter.dev under Dashboard → API Keys):

```bash
hermes auth add atmorouter                 # or: export ATMOROUTER_API_KEY=ar-...
hermes -z "hello" --provider atmorouter -m zai/glm-5.3
```

Confirm the model ID in the [live catalog](https://atmorouter.dev/models) first.

| Setting | Value |
| --- | --- |
| Provider id | `atmorouter` (aliases `atmo`, `atmo-router`) |
| API key env var | `ATMOROUTER_API_KEY` |
| Base URL override | `ATMOROUTER_BASE_URL` (default `https://atmorouter.dev/v1`) |
| API mode | `chat_completions` |
| Model list | live `GET https://atmorouter.dev/v1/models`; a short fallback list is shown only when that is unreachable |
| Aux model (compression, titles) | `cb/deepseek-v4.1-flash` |

Vision is left off (`supports_vision` default `False`) because input modalities differ per model.

## What this plugin does and sends

- **Network calls:** Hermes' normal provider traffic to `https://atmorouter.dev/v1`: your prompts, conversation history, tool definitions and tool results. See the [Privacy Policy](https://atmorouter.dev/privacy) and [Terms](https://atmorouter.dev/terms).
- **Model listing:** the picker calls `GET /v1/models` with your key when one is present; the public catalog also works without a key.
- **Billing:** usage is billed per token from your prepaid AtmoRouter balance. The plugin itself makes no payments.
- **Credentials:** `ATMOROUTER_API_KEY` only, through Hermes' standard provider auth. The plugin never reads `.env`, `auth.json` or any other credential store.
- **No** background processes, self-updating code, shell commands or telemetry. Requests carry a `User-Agent: HermesAgent-AtmoRouter/<version>` header, because AtmoRouter sits behind Cloudflare, which rejects some bare HTTP-library user agents.

## Changes

- **0.1.2:** re-hosted in the ecosystem monorepo; fallback and aux model IDs refreshed against the live public catalog.
- **0.1.1:** earlier standalone release under the AtmoRouter team's account.
- **0.1.0:** first release.

## Development

```bash
python3 -m unittest discover -s tests -v
```

`hermes plugins validate --install-deps .` can be run if you have Hermes installed.

## License

MIT
