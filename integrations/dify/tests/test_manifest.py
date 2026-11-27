import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class ManifestTests(unittest.TestCase):
    def test_manifest_author_and_runner(self):
        text = (ROOT / "manifest.yaml").read_text(encoding="utf-8")
        self.assertIn('author: "BeckleyTenriajeng"', text)
        self.assertIn("contact: admin@atmorouter.dev", text)
        self.assertIn('name: "atmorouter"', text)
        self.assertIn("3.12", text)
        self.assertIn('privacy: "./PRIVACY.md"', text)
        self.assertIn("atmorouter.dev", text)
        self.assertIn("provider/atmorouter.yaml", text)

    def test_default_endpoint(self):
        text = (ROOT / "provider/atmorouter.yaml").read_text(encoding="utf-8")
        self.assertIn("default: https://atmorouter.dev/v1", text)
        self.assertIn("customizable-model", text)
        self.assertIn("provider_source: provider/atmorouter.py", text)
        self.assertIn("models/llm/llm.py", text)

    def test_privacy_and_readme_exist(self):
        self.assertTrue((ROOT / "PRIVACY.md").exists())
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("https://atmorouter.dev/v1", readme)
        self.assertNotIn("free tier", readme.lower())


if __name__ == "__main__":
    unittest.main()
