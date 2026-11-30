# LLM Gateway Price Tracker

Weekly price comparison of **AtmoRouter** vs **OpenRouter** — per model, per million tokens — updated by GitHub Actions.

> Disclosure: maintained by [AtmoRouter](https://atmorouter.dev). Both sides are fetched from public APIs by this script; nothing in the table is typed by hand. The blended price is a 3:1 input:output heuristic (`(3 × input + 1 × output) / 4`), not a bill. Prices move with capacity. Check each gateway's own catalog before you commit budget.

OpenRouter rows are matched only when a model-id *suffix* is unique on OpenRouter, so a shared name is left unmatched rather than compared incorrectly.

## Why

Picking a gateway by price means tabbing between pricing pages. This tool writes one JSON snapshot and one README table, refreshed weekly. `git log data/data.json` is the history.

## Latest snapshot

_Auto-updated 2026-11-30T13:00:26Z — 236 models, 164 uniquely matched on OpenRouter, 138 of those cheaper on AtmoRouter in this snapshot._

## Cheapest 25 models (blended $/M tokens, 3:1 in:out)

| Model | In $/M | Out $/M | Blended | vs OpenRouter | Context |
|---|---|---|---|---|---|
| `mimotp/mimo-v2.6-flash` | $0.0003 | $0.0007 | $0.0004 | −99.8% | 1000k |
| `zai/glm-5.3-flash` | $0.0004 | $0.0013 | $0.0006 | −99% | 1000k |
| `mm/MiniMax-M3.1-Flash` | $0.0004 | $0.0015 | $0.0007 | — | 1000k |
| `mm/MiniMax-M3.1-Flash-Preview` | $0.0004 | $0.0015 | $0.0007 | — | 1000k |
| `az/FW-GLM-5.3-Flash` | $0.0005 | $0.0016 | $0.0007 | — | 1000k |
| `zai/glm-4.6v` | $0.0008 | $0.0022 | $0.0011 | −99.8% | 200k |
| `az/DeepSeek-V4.1-Flash` | $0.0008 | $0.0030 | $0.0013 | — | 1000k |
| `mm/MiniMax-M2.5` | $0.0008 | $0.0030 | $0.0013 | — | 204k |
| `mm/MiniMax-M2.7` | $0.0008 | $0.0030 | $0.0013 | — | 204k |
| `mm/MiniMax-M3` | $0.0008 | $0.0030 | $0.0013 | — | 1000k |
| `mimotp/mimo-v2.6-pro` | $0.0011 | $0.0022 | $0.0014 | −99.8% | 1000k |
| `cx/gpt-6-luna` | $0.0013 | $0.0063 | $0.0025 | −99% | 400k |
| `mm/MiniMax-M2.5-highspeed` | $0.0015 | $0.0060 | $0.0026 | — | 204k |
| `mm/MiniMax-M2.7-highspeed` | $0.0015 | $0.0060 | $0.0026 | — | 204k |
| `mmcn/MiniMax-M2.5-highspeed` | $0.0015 | $0.0060 | $0.0026 | — | 204k |
| `ag/gemini-3.8-flash-high` | $0.0019 | $0.0094 | $0.0037 | — | 1000k |
| `az/gpt-5.4-mini` | $0.0019 | $0.011 | $0.0042 | −99.8% | 400k |
| `oai/gpt-6-luna` | $0.0025 | $0.013 | $0.0050 | −98% | 1050k |
| `orca/deepseek/deepseek-v4.1-flash-1017` | $0.0030 | $0.012 | $0.0053 | −98% | 1048k |
| `mv/zai-glm-5-3-flash` | $0.0034 | $0.011 | $0.0053 | — | 1000k |
| `zai/glm-5.3` | $0.0035 | $0.011 | $0.0054 | −99% | 1000k |
| `zai/glm-5.4` | $0.0035 | $0.011 | $0.0054 | — | 1000k |
| `cb/deepseek-v4.1-flash-sg` | $0.0041 | $0.017 | $0.0072 | — | 1000k |
| `ag/gemini-4-hydrogen` | $0.0037 | $0.019 | $0.0075 | −99.8% | 1048k |
| `mv/mistral-medium-3-5` | $0.0037 | $0.019 | $0.0075 | −99.8% | 262k |

_Full data for all 236 models: [`data/data.json`](data/data.json)._

## How it works

- `scripts/fetch_prices.py` — pulls both public APIs (no auth), normalizes to $/M tokens, writes `data/data.json`
- `scripts/render_readme.py` — rebuilds this README from the snapshot
- GitHub Actions (`.github/workflows/price-tracker.yml`) runs weekly and commits when the data changes

## Use the snapshot

```bash
curl -s https://raw.githubusercontent.com/BeckleyTenriajeng/atmorouter-ecosystem/main/tools/price-tracker/data/data.json | head
```

Or fetch the live sources directly:

- AtmoRouter catalog: `https://atmorouter.dev/api/dashboard/catalog` (public, no auth)
- AtmoRouter models: `https://atmorouter.dev/v1/models` (public, no auth)
- OpenRouter: `https://openrouter.ai/api/v1/models` (public, no auth)

## License

MIT
