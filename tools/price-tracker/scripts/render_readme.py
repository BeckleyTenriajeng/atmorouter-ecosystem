#!/usr/bin/env python3
"""Render the price-tracker README from data/data.json."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "data.json"
README = ROOT / "README.md"
TOP_N = 25

HEADER = """# LLM Gateway Price Tracker

Weekly price comparison of **AtmoRouter** vs **OpenRouter** — per model, per million tokens — updated by GitHub Actions.

> Disclosure: maintained by [AtmoRouter](https://atmorouter.dev). Both sides are fetched from public APIs by this script; nothing in the table is typed by hand. The blended price is a 3:1 input:output heuristic (`(3 × input + 1 × output) / 4`), not a bill. Prices move with capacity. Check each gateway's own catalog before you commit budget.

OpenRouter rows are matched only when a model-id *suffix* is unique on OpenRouter, so a shared name is left unmatched rather than compared incorrectly.

## Why

Picking a gateway by price means tabbing between pricing pages. This tool writes one JSON snapshot and one README table, refreshed weekly. `git log data/data.json` is the history.

## Latest snapshot

"""

FOOTER = """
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
"""


def fmt_money(value) -> str:
    if value is None:
        return "—"
    if value >= 1:
        return f"${value:.2f}".rstrip("0").rstrip(".")
    if value >= 0.01:
        return f"${value:.3f}".rstrip("0").rstrip(".")
    return f"${value:.4f}"


def _pct_number(value: float) -> str:
    """Avoid rounding 99.6% up to a misleading 100%."""
    abs_value = abs(value)
    if abs_value >= 99.5 and abs_value < 100:
        return f"{abs_value:.1f}"
    if abs_value >= 1:
        return f"{abs_value:.0f}"
    return f"{abs_value:.1f}"


def fmt_pct(value) -> str:
    if value is None:
        return "—"
    # Positive means AtmoRouter blended is lower than OpenRouter.
    if value > 0:
        return f"−{_pct_number(value)}%"
    if value < 0:
        return f"+{_pct_number(value)}%"
    return "0%"


def main() -> int:
    snapshot = json.loads(DATA.read_text(encoding="utf-8"))
    models = snapshot.get("models") or []
    generated = snapshot.get("generated_at", "unknown")
    matched = [row for row in models if "openrouter" in row]
    cheaper = [row for row in matched if (row.get("vs_openrouter_pct") or 0) > 0]

    lines = [HEADER]
    lines.append(
        f"_Auto-updated {generated} — {len(models)} models, "
        f"{len(matched)} uniquely matched on OpenRouter, "
        f"{len(cheaper)} of those cheaper on AtmoRouter in this snapshot._"
    )
    lines.append("")
    lines.append(f"## Cheapest {min(TOP_N, len(models))} models (blended $/M tokens, 3:1 in:out)")
    lines.append("")
    lines.append("| Model | In $/M | Out $/M | Blended | vs OpenRouter | Context |")
    lines.append("|---|---|---|---|---|---|")
    for row in models[:TOP_N]:
        atmo = row["atmorouter"]
        ctx = atmo.get("context_length")
        ctx_s = f"{int(ctx / 1000)}k" if isinstance(ctx, (int, float)) and ctx else "—"
        lines.append(
            f"| `{row['id']}` | {fmt_money(atmo['input_per_m'])} | {fmt_money(atmo['output_per_m'])} | "
            f"{fmt_money(atmo['blended_per_m'])} | {fmt_pct(row.get('vs_openrouter_pct'))} | {ctx_s} |"
        )
    lines.append("")
    lines.append(f"_Full data for all {len(models)} models: [`data/data.json`](data/data.json)._")
    lines.append(FOOTER)
    README.write_text("".join(line if line.endswith("\n") else line + "\n" for line in lines), encoding="utf-8")
    print(f"wrote {README}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
