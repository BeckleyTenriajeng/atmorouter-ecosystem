import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "askcode").read_text(encoding="utf-8")
README = (ROOT / "README.md").read_text(encoding="utf-8")


class AskcodeDefaultsTests(unittest.TestCase):
    def test_default_model_is_a_live_family_id(self):
        self.assertIn('DEFAULT_MODEL = os.environ.get("ASKCODE_MODEL", "cb/deepseek-v4.1-flash")', SOURCE)
        self.assertNotIn("atmo/deepseek-v4.1-flash", SOURCE)
        self.assertNotIn("100M", SOURCE)
        self.assertNotIn("free tier", SOURCE.lower())

    def test_readme_has_no_promotional_free_tier(self):
        self.assertNotIn("free tier", README.lower())
        self.assertIn("cb/deepseek-v4.1-flash", README)
        self.assertIn("https://atmorouter.dev/v1", README)


if __name__ == "__main__":
    unittest.main()
