"""Embedding generation abstraction."""

from typing import Optional
from langchain_core.embeddings import Embeddings
from app.config import settings
from app.utils import logger


def get_embeddings(provider: Optional[str] = None) -> Embeddings:
    """Get an embeddings model based on the configured provider.
    
    Args:
        provider: Override the default provider ("openai" or "gemini")
        
    Returns:
        A LangChain embeddings instance
    """
    provider = provider or settings.LLM_PROVIDER

    if provider == "openai":
        if not settings.OPENAI_API_KEY:
            logger.warning("No OpenAI API key, using mock embeddings")
            return _get_mock_embeddings()
        
        from langchain_openai import OpenAIEmbeddings
        
        return OpenAIEmbeddings(
            model=settings.OPENAI_EMBEDDING_MODEL,
            api_key=settings.OPENAI_API_KEY,
        )
    
    elif provider == "gemini":
        if not settings.GOOGLE_API_KEY:
            logger.warning("No Google API key, using mock embeddings")
            return _get_mock_embeddings()
        
        from langchain_google_genai import GoogleGenerativeAIEmbeddings
        
        return GoogleGenerativeAIEmbeddings(
            model="models/embedding-001",
            google_api_key=settings.GOOGLE_API_KEY,
        )
    
    else:
        raise ValueError(f"Unsupported embedding provider: {provider}")


def _get_mock_embeddings() -> Embeddings:
    """Return mock embeddings for development without API keys."""
    from langchain_core.embeddings import FakeEmbeddings
    
    return FakeEmbeddings(size=384)
