"""AtmoRouter provider profile for Hermes Agent.

Registers AtmoRouter (https://atmorouter.dev) as a provider over its
OpenAI-compatible Chat Completions endpoint. Credential resolution, the
``/model`` picker, ``hermes doctor`` and the ``--provider`` flag all wire up
from the provider registry, so this plugin touches no core files.

Model ids carry a family prefix (``cc/claude-sonnet-5-5``, ``cx/gpt-5.6-sol``,
``zai/glm-5.3``, ``cb/deepseek-v4.1-flash`` …). The live catalog comes from
``GET https://atmorouter.dev/v1/models``; ``fallback_models`` is only shown
when that catalog is unreachable. Every fallback id must exist in the public
catalog at release time.
"""

from __future__ import annotations

import dataclasses
import logging
from typing import Any

from providers import register_provider
from providers.base import ProviderProfile

logger = logging.getLogger(__name__)

PROVIDER_ID = "atmorouter"
API_KEY_ENV = "ATMOROUTER_API_KEY"
BASE_URL_ENV = "ATMOROUTER_BASE_URL"
BASE_URL = "https://atmorouter.dev/v1"
PLUGIN_VERSION = "0.1.2"

# Fast, inexpensive catalog id: suits compression and title generation.
DEFAULT_AUX_MODEL = "cb/deepseek-v4.1-flash"

# Shown only when the live catalog is unreachable; every id is checked
# against GET /v1/models in this package's tests.
FALLBACK_MODELS = (
    "cc/claude-sonnet-5-5",
    "cc/claude-opus-4-7",
    "cx/gpt-5.6-sol",
    "nebula/gemini-3.8-flash",
    "zai/glm-5.3",
    "alicn/kimi-k2.7-code",
    "alicn/qwen3.8-max",
    "cb/deepseek-v4.1-flash",
)


def _supported_kwargs(cls: type, kwargs: dict[str, Any]) -> dict[str, Any]:
    """Drop profile fields the installed Hermes build does not define.

    Passing a field an older build lacks raises ``TypeError`` at import, which
    the plugin loader swallows, so the provider would silently fail to
    register. Filtering to the fields this build knows degrades gracefully.
    """
    try:
        known = {field.name for field in dataclasses.fields(cls)}
    except TypeError:  # pragma: no cover - non-dataclass profile base
        return dict(kwargs)
    dropped = sorted(set(kwargs) - known)
    if dropped:
        logger.debug(
            "atmorouter: this Hermes build has no profile field(s) %s, skipping",
            ", ".join(dropped),
        )
    return {key: value for key, value in kwargs.items() if key in known}


PROFILE_FIELDS: dict[str, Any] = {
    "name": PROVIDER_ID,
    "aliases": ("atmo", "atmo-router"),
    "display_name": "AtmoRouter",
    "description": "AtmoRouter: one OpenAI-compatible key for the live model catalog",
    "signup_url": "https://atmorouter.dev",
    "env_vars": (API_KEY_ENV, BASE_URL_ENV),
    "base_url": BASE_URL,
    "hostname": "atmorouter.dev",
    "auth_type": "api_key",
    "api_mode": "chat_completions",
    # Identify Hermes Agent traffic. AtmoRouter sits behind Cloudflare, which
    # rejects some bare HTTP-library User-Agents (e.g. Python-urllib).
    "default_headers": {"User-Agent": f"HermesAgent-AtmoRouter/{PLUGIN_VERSION}"},
    "default_aux_model": DEFAULT_AUX_MODEL,
    "fallback_models": FALLBACK_MODELS,
}

# Imported by Hermes. Unit tests parse this file; they do not import it.
atmorouter = ProviderProfile(**_supported_kwargs(ProviderProfile, PROFILE_FIELDS))

register_provider(atmorouter)
