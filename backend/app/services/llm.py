"""LLM provider abstraction for OpenAI and Google Gemini."""

from typing import Optional
from langchain_core.language_models import BaseChatModel
from app.config import settings
from app.utils import logger


def get_llm(
    provider: Optional[str] = None,
    temperature: float = 0.0,
    max_tokens: int = 2048,
    streaming: bool = False,
) -> BaseChatModel:
    """Get an LLM instance based on the configured provider.
    
    Args:
        provider: Override the default provider ("openai" or "gemini")
        temperature: LLM temperature (0.0 = deterministic)
        max_tokens: Maximum output tokens
        streaming: Enable streaming output
        
    Returns:
        A LangChain chat model instance
    """
    provider = provider or settings.LLM_PROVIDER

    if provider == "openai":
        if not settings.OPENAI_API_KEY:
            logger.warning("No OpenAI API key found, using mock LLM")
            return _get_mock_llm()
        
        from langchain_openai import ChatOpenAI
        
        return ChatOpenAI(
            model=settings.OPENAI_MODEL,
            api_key=settings.OPENAI_API_KEY,
            temperature=temperature,
            max_tokens=max_tokens,
            streaming=streaming,
        )
    
    elif provider == "gemini":
        if not settings.GOOGLE_API_KEY:
            logger.warning("No Google API key found, using mock LLM")
            return _get_mock_llm()
        
        from langchain_google_genai import ChatGoogleGenerativeAI
        
        return ChatGoogleGenerativeAI(
            model=settings.GEMINI_MODEL,
            google_api_key=settings.GOOGLE_API_KEY,
            temperature=temperature,
            max_output_tokens=max_tokens,
        )
    
    else:
        raise ValueError(f"Unsupported LLM provider: {provider}")


def get_structured_llm(provider: Optional[str] = None):
    """Get an LLM configured for structured/JSON output (used for grading)."""
    return get_llm(provider=provider, temperature=0.0, max_tokens=256)


def _get_mock_llm() -> BaseChatModel:
    """Return a mock LLM for development without API keys."""
    from langchain_core.language_models import FakeListChatModel
    
    return FakeListChatModel(
        responses=[
            "This is a mock response. Please configure an API key (OPENAI_API_KEY or GOOGLE_API_KEY) in your .env file to use a real LLM.",
        ]
    )
