"""AtmoRouter LLM adapter on top of Dify's OpenAI-compatible implementation."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from dify_plugin.interfaces.model.openai_compatible.llm import OAICompatLargeLanguageModel

DEFAULT_ENDPOINT = "https://atmorouter.dev/v1"


class AtmoRouterLargeLanguageModel(OAICompatLargeLanguageModel):
    def validate_credentials(self, model: str, credentials: dict) -> None:
        merged: dict[str, Any] = dict(credentials or {})
        merged["endpoint_url"] = str(merged.get("endpoint_url") or DEFAULT_ENDPOINT).rstrip("/")
        merged.setdefault("mode", "chat")
        merged.setdefault("context_size", "128000")
        super().validate_credentials(model, merged)
