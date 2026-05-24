"""Model-provider factory — swap LLM backends via settings.llm_provider."""

from quorum.models.provider import get_model

__all__ = ["get_model"]
