from collections.abc import Mapping

from dify_plugin import ModelProvider


class AtmoRouterProvider(ModelProvider):
    def validate_provider_credentials(self, credentials: Mapping) -> None:
        """Customizable-model credentials are validated per model."""
        return None
