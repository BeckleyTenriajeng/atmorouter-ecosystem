import ast
import json
import unittest
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INIT = (ROOT / "__init__.py").read_text(encoding="utf-8")
YAML = (ROOT / "plugin.yaml").read_text(encoding="utf-8")
CATALOG_URL = "https://atmorouter.dev/v1/models"
USER_AGENT = "atmorouter-ecosystem-hermes-tests/0.1"


def _string_tuple(name: str) -> tuple[str, ...]:
    module = ast.parse(INIT)
    for node in module.body:
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id == name:
                    value = ast.literal_eval(node.value)
                    if isinstance(value, str):
                        return (value,)
                    return tuple(value)
    raise AssertionError(f"{name} not found")


class PluginStaticTests(unittest.TestCase):
    def test_plugin_yaml_fields(self):
        self.assertIn("name: atmorouter", YAML)
        self.assertIn("kind: model-provider", YAML)
        self.assertRegex(YAML, r"version:\s*0\.1\.2")

    def test_fallback_ids_have_family_prefix(self):
        models = _string_tuple("FALLBACK_MODELS") + _string_tuple("DEFAULT_AUX_MODEL")
        self.assertGreaterEqual(len(models), 8)
        for model_id in models:
            self.assertRegex(model_id, r"^[^/\s]+/[^/\s].*$", msg=model_id)

    def test_does_not_claim_retired_prefixes(self):
        models = _string_tuple("FALLBACK_MODELS") + _string_tuple("DEFAULT_AUX_MODEL")
        for model_id in models:
            self.assertFalse(model_id.startswith("atmo/"), model_id)
            self.assertNotEqual(model_id.split("/")[0], "ali")


class LiveCatalogTests(unittest.TestCase):
    def test_fallback_ids_exist_in_public_catalog(self):
        req = urllib.request.Request(
            CATALOG_URL,
            headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=30) as response:
            payload = json.load(response)
        ids = {model["id"] for model in payload["data"]}
        missing = [model for model in _string_tuple("FALLBACK_MODELS") + _string_tuple("DEFAULT_AUX_MODEL") if model not in ids]
        self.assertEqual(missing, [], msg=f"fallback ids missing from {CATALOG_URL}")


if __name__ == "__main__":
    unittest.main()
