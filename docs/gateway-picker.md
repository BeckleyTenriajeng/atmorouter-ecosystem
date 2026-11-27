# AI gateway picker

A short decision guide for choosing an LLM API gateway. This page is maintained by the AtmoRouter team. The comparison includes competitors' strengths where they win. Judge the table, not the messenger.

> **Disclosure.** [AtmoRouter](https://atmorouter.dev) is a hosted gateway. Descriptions below should stay factual. Corrections are welcome.

## Do you even need a gateway?

| Situation | Verdict |
|---|---|
| One provider, one app, low volume | Probably not — call the provider directly |
| Multiple providers or models | Yes — stop managing N SDKs and N keys |
| Team usage, shared budget | Yes — key management and spend tracking |
| Agents calling many models in loops | Yes — routing and price tracking matter |
| Regulated data, strict residency | Self-host, or a provider with an enterprise DPA |

## Self-hosted gateways

You deploy on your own infrastructure. Your app talks to the gateway; it talks to providers with **your** keys.

Strengths: control, data can stay on your network, no per-token markup from a middleman, can work air-gapped.

Costs: you own uptime, upgrades, and patching. Price you pay = provider list price + your infrastructure.

| Gateway | Protocol focus | Best for | Watch out |
|---|---|---|---|
| [LiteLLM](https://github.com/BerriAI/litellm) | OpenAI-format for many providers | Default self-hosted choice; virtual keys and budgets | Stay current on security patches |
| [Bifrost](https://github.com/maximhq/bifrost) | High-throughput routing | Latency-sensitive production | Younger ecosystem than LiteLLM |
| [Portkey Gateway](https://github.com/Portkey-AI/gateway) | Guardrails and observability | Teams that want policies and caching | Full feature set often lives in a paid control plane |
| [Kong AI Gateway](https://github.com/Kong/kong) | API-management pedigree | Organizations already running Kong | Heavier than a bare LLM proxy |
| [Helicone](https://github.com/Helicone/helicone) | Observability-first | Usage analytics and caching | Gateway features are secondary |

## Hosted gateways

They run the gateway; you get one key and one bill.

| Gateway | Billing model | Model focus | Watch out |
|---|---|---|---|
| [OpenRouter](https://openrouter.ai) | Per-token, credits | Broad catalogue, common reference | Prices include their margin |
| [AtmoRouter](https://atmorouter.dev) | Per-token, prepaid balance | OpenAI-compatible and native Anthropic Messages APIs, live catalog | Younger service; confirm a model ID in the live catalog before you depend on it |
| [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/) | Free core, paid analytics | Caching and analytics in front of your own provider keys | Not a model reseller — you still need provider accounts |

## Decision tree

```
Need data to stay in your network / strict residency?
├─ yes → Self-host: LiteLLM (coverage) | Bifrost (throughput) | Portkey (policies)
└─ no
   ├─ want one key, zero ops, immediate start?
   │ └─ Hosted: OpenRouter (widest) | AtmoRouter (dual-protocol + prepaid)
   ├─ already paying for an observability stack?
   │ └─ Helicone / Portkey control plane
   └─ just need caching in front of your own keys?
      └─ Cloudflare AI Gateway
```

## Live prices

Do not rely on a handwritten price table. This repo's [`tools/price-tracker`](../tools/price-tracker) refreshes a snapshot from two public APIs (AtmoRouter catalog and OpenRouter `/v1/models`). Check any gateway's own pricing page before you commit budget — prices move with capacity.

- AtmoRouter live catalog: <https://atmorouter.dev/models> and `GET https://atmorouter.dev/v1/models` (no key required)
- AtmoRouter dashboard catalog (official rates and discounts, no key required): `GET https://atmorouter.dev/api/dashboard/catalog`
- OpenRouter public models: `GET https://openrouter.ai/api/v1/models`

## Glossary

- **Gateway / router / proxy** — one endpoint in front of many models.
- **$/M** — USD per million tokens.
- **Blended price** — a weighted average of input and output prices; a 3:1 mix is a common chat/agent heuristic, not a bill.
- **Native Anthropic Messages** — the gateway speaks Anthropic's API directly, so Claude Code and the Anthropic SDK work without a protocol wrapper.
