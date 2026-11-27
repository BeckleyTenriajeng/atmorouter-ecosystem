# LLM Gateway Price Tracker

Weekly price comparison of **AtmoRouter** vs **OpenRouter** — per model, per million tokens — updated by GitHub Actions.

> Disclosure: maintained by [AtmoRouter](https://atmorouter.dev). Both sides are fetched from public APIs by this script; nothing in the table is typed by hand. The blended price is a 3:1 input:output heuristic (`(3 × input + 1 × output) / 4`), not a bill. Prices move with capacity. Check each gateway's own catalog before you commit budget.

OpenRouter rows are matched only when a model-id *suffix* is unique on OpenRouter, so a shared name is left unmatched rather than compared incorrectly.

## Why

Picking a gateway by price means tabbing between pricing pages. This tool writes one JSON snapshot and one README table, refreshed weekly. `git log data/data.json` is the history.

## Latest snapshot

_Auto-updated 2026-11-27T14:49:22Z — 157 models, 98 uniquely matched on OpenRouter, 90 of those cheaper on AtmoRouter in this snapshot._

## Cheapest 25 models (blended $/M tokens, 3:1 in:out)

| Model | In $/M | Out $/M | Blended | vs OpenRouter | Context |
|---|---|---|---|---|---|
| `zai/glm-5.3-flash` | $0.0004 | $0.0013 | $0.0006 | −99.8% | 1000k |
| `mm/MiniMax-M3.1-Flash` | $0.0004 | $0.0015 | $0.0007 | — | 1000k |
| `mm/MiniMax-M3.1-Flash-Preview` | $0.0004 | $0.0015 | $0.0007 | — | 1000k |
| `zai/glm-4.6v` | $0.0008 | $0.0022 | $0.0011 | −99.8% | 200k |
| `mm/MiniMax-M2.5` | $0.0008 | $0.0030 | $0.0013 | — | 204k |
| `mm/MiniMax-M2.7` | $0.0008 | $0.0030 | $0.0013 | — | 204k |
| `mm/MiniMax-M3` | $0.0008 | $0.0030 | $0.0013 | — | 1000k |
| `mm/MiniMax-M2.5-highspeed` | $0.0015 | $0.0060 | $0.0026 | — | 204k |
| `mm/MiniMax-M2.7-highspeed` | $0.0015 | $0.0060 | $0.0026 | — | 204k |
| `mmcn/MiniMax-M2.5-highspeed` | $0.0015 | $0.0060 | $0.0026 | — | 204k |
| `zai/glm-5.3` | $0.0035 | $0.011 | $0.0054 | −99% | 1000k |
| `zai/glm-5.4` | $0.0035 | $0.011 | $0.0054 | — | 1000k |
| `mv/mistral-medium-3-5` | $0.0037 | $0.019 | $0.0075 | −99.8% | 262k |
| `mv/zai-glm-5-3-flash` | $0.0049 | $0.016 | $0.0077 | — | 1000k |
| `cb/deepseek-v4.1-flash-sg` | $0.0067 | $0.027 | $0.012 | — | 1000k |
| `cc/claude-haiku-5-5` | $0.0070 | $0.035 | $0.014 | — | 1000k |
| `cx/gpt-6-luna` | $0.0075 | $0.037 | $0.015 | −92% | 400k |
| `nebula/glm-5.3-flash` | $0.01 | $0.03 | $0.015 | −94% | 1000k |
| `cb/glm-5.3-flash` | $0.01 | $0.034 | $0.016 | −93% | 1000k |
| `cb/hy3` | $0.0095 | $0.039 | $0.017 | −93% | 192k |
| `cb/deepseek-v4.1-flash` | $0.01 | $0.041 | $0.018 | −80% | 1000k |
| `cb/minimax-m3.1-flash` | $0.01 | $0.041 | $0.018 | −93% | 1000k |
| `nebula/deepseek-v4.1-flash-1017` | $0.01 | $0.05 | $0.02 | −92% | 1000k |
| `mv/deepseek-v4-1-flash-1017` | $0.014 | $0.057 | $0.025 | — | 1000k |
| `mv/zai-glm-5-3` | $0.018 | $0.055 | $0.027 | — | 1000k |

_Full data for all 157 models: [`data/data.json`](data/data.json)._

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
