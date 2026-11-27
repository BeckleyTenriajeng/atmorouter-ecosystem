#!/usr/bin/env python3
"""Fetch current per-model prices from public gateway APIs and write data.json.

Sources (no auth required):
  - OpenRouter   https://openrouter.ai/api/v1/models
  - AtmoRouter   https://atmorouter.dev/api/dashboard/catalog

The dashboard catalog includes official list rates, which /v1/models does not.
Only models present in the catalog are listed. Matching against OpenRouter is
by model-id suffix, and only when that suffix is unique on OpenRouter, so a
shared name does not produce a misleading comparison.

Output (repo-relative or next to this package): data/data.json
"""
from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

OPENROUTER_URL = "https://openrouter.ai/api/v1/models"
ATMOROUTER_URL = "https://atmorouter.dev/api/dashboard/catalog"
IN_W, OUT_W = 3.0, 1.0
USER_AGENT = "atmorouter-ecosystem-price-tracker/0.1 (+https://github.com/BeckleyTenriajeng/atmorouter-ecosystem)"


def package_root() -> Path:
    return Path(__file__).resolve().parents[1]


def fetch_json(url: str, opener=None):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    src = opener or urllib.request.urlopen
    with src(req, timeout=60) as response:
        return json.load(response)


def norm(value):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    if number != number:  # NaN
        return None
    return number


def blended(in_usd_m: float, out_usd_m: float) -> float:
    return (in_usd_m * IN_W + out_usd_m * OUT_W) / (IN_W + OUT_W)


def unique_suffix_index(models: list[dict]) -> dict[str, dict]:
    """Map trailing id segment -> model only when exactly one model uses it."""
    buckets: dict[str, list[dict]] = {}
    for model in models:
        mid = model.get("id")
        if not isinstance(mid, str) or "/" not in mid:
            continue
        suffix = mid.split("/")[-1]
        buckets.setdefault(suffix, []).append(model)
    return {suffix: group[0] for suffix, group in buckets.items() if len(group) == 1}


def build_snapshot(atmo: dict, openrouter: dict, generated_at: str | None = None) -> dict:
    out = {
        "generated_at": generated_at or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "sources": {"atmorouter": ATMOROUTER_URL, "openrouter": OPENROUTER_URL},
        "models": [],
    }
    atmo_models = atmo.get("data") or []
    if not atmo_models:
        raise SystemExit("ERROR: AtmoRouter catalog returned no models")

    or_unique = unique_suffix_index(openrouter.get("data") or [])

    for model in atmo_models:
        if model.get("enabled") is False:
            continue
        mid = model.get("id")
        if not isinstance(mid, str):
            continue
        in_usd_m = norm(model.get("input_price"))
        out_usd_m = norm(model.get("output_price"))
        if in_usd_m is None or out_usd_m is None:
            continue
        row = {
            "id": mid,
            "family": model.get("family"),
            "atmorouter": {
                "input_per_m": in_usd_m,
                "output_per_m": out_usd_m,
                "blended_per_m": round(blended(in_usd_m, out_usd_m), 6),
                "context_length": model.get("context_length"),
            },
        }
        suffix = mid.split("/")[-1]
        other = or_unique.get(suffix)
        if other:
            or_in = norm((other.get("pricing") or {}).get("prompt"))
            or_out = norm((other.get("pricing") or {}).get("completion"))
            if or_in is not None:
                or_in *= 1_000_000
            if or_out is not None:
                or_out *= 1_000_000
            entry = {
                "id": other["id"],
                "input_per_m": round(or_in, 6) if or_in is not None else None,
                "output_per_m": round(or_out, 6) if or_out is not None else None,
            }
            if or_in and or_out:
                or_blended = blended(or_in, or_out)
                entry["blended_per_m"] = round(or_blended, 6)
                # Skip a percentage when the OpenRouter blended price is ~0,
                # which would otherwise display as an impossible -100%.
                if or_blended >= 0.0001:
                    entry_pct = (or_blended - blended(in_usd_m, out_usd_m)) / or_blended * 100
                    row["vs_openrouter_pct"] = round(entry_pct, 1)
            row["openrouter"] = entry
        out["models"].append(row)

    out["models"].sort(key=lambda row: row["atmorouter"]["blended_per_m"])
    return out


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("-o", "--output", type=Path, default=package_root() / "data" / "data.json")
    args = parser.parse_args(argv)

    snapshot = build_snapshot(fetch_json(ATMOROUTER_URL), fetch_json(OPENROUTER_URL))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("w", encoding="utf-8") as handle:
        json.dump(snapshot, handle, indent=2)
        handle.write("\n")

    matched = sum(1 for row in snapshot["models"] if "openrouter" in row)
    print(f"wrote {args.output}: {len(snapshot['models'])} models ({matched} uniquely matched on OpenRouter)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
