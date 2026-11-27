import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from fetch_prices import build_snapshot, unique_suffix_index  # noqa: E402


class UniqueSuffixTests(unittest.TestCase):
    def test_drops_ambiguous_suffixes(self):
        index = unique_suffix_index(
            [
                {"id": "openai/gpt-4o"},
                {"id": "acme/gpt-4o"},
                {"id": "anthropic/claude-sonnet-5-5"},
            ]
        )
        self.assertIn("claude-sonnet-5-5", index)
        self.assertNotIn("gpt-4o", index)


class SnapshotTests(unittest.TestCase):
    def test_matches_unique_suffix_and_skips_disabled(self):
        atmo = {
            "data": [
                {
                    "id": "cc/claude-sonnet-5-5",
                    "enabled": True,
                    "family": "Claude",
                    "input_price": 0.15,
                    "output_price": 0.75,
                    "context_length": 200000,
                },
                {
                    "id": "old/retired",
                    "enabled": False,
                    "input_price": 0.1,
                    "output_price": 0.2,
                },
            ]
        }
        openrouter = {
            "data": [
                {
                    "id": "anthropic/claude-sonnet-5-5",
                    "pricing": {"prompt": 0.000003, "completion": 0.000015},
                }
            ]
        }
        snap = build_snapshot(atmo, openrouter, generated_at="2026-11-27T00:00:00Z")
        self.assertEqual([row["id"] for row in snap["models"]], ["cc/claude-sonnet-5-5"])
        row = snap["models"][0]
        self.assertEqual(row["openrouter"]["id"], "anthropic/claude-sonnet-5-5")
        self.assertAlmostEqual(row["openrouter"]["input_per_m"], 3.0)
        self.assertGreater(row["vs_openrouter_pct"], 0)

    def test_does_not_match_ambiguous_openrouter_suffix(self):
        atmo = {
            "data": [
                {
                    "id": "cb/glm-5.3",
                    "enabled": True,
                    "input_price": 0.01,
                    "output_price": 0.02,
                }
            ]
        }
        openrouter = {
            "data": [
                {"id": "vendor-a/glm-5.3", "pricing": {"prompt": 0.000001, "completion": 0.000002}},
                {"id": "vendor-b/glm-5.3", "pricing": {"prompt": 0.000003, "completion": 0.000004}},
            ]
        }
        snap = build_snapshot(atmo, openrouter, generated_at="2026-11-27T00:00:00Z")
        self.assertNotIn("openrouter", snap["models"][0])
        self.assertNotIn("vs_openrouter_pct", snap["models"][0])

    def test_skips_percent_when_openrouter_blended_is_near_zero(self):
        atmo = {
            "data": [
                {
                    "id": "cb/almost-free",
                    "enabled": True,
                    "input_price": 0.01,
                    "output_price": 0.02,
                }
            ]
        }
        openrouter = {
            "data": [
                {
                    "id": "or/almost-free",
                    "pricing": {"prompt": 1e-14, "completion": 1e-14},
                }
            ]
        }
        snap = build_snapshot(atmo, openrouter, generated_at="2026-11-27T00:00:00Z")
        self.assertIn("openrouter", snap["models"][0])
        self.assertNotIn("vs_openrouter_pct", snap["models"][0])


if __name__ == "__main__":
    unittest.main()
