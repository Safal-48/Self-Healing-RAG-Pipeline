"""ChromaDB vector store operations."""

import uuid
from typing import Optional
from langchain_core.documents import Document
from app.config import settings
from app.services.embeddings import get_embeddings
from app.utils import logger

# Module-level store reference
_vectorstore = None
_chroma_client = None


def get_vectorstore():
    """Get or create the ChromaDB vector store instance."""
    global _vectorstore, _chroma_client
    
    if _vectorstore is not None:
        return _vectorstore
    
    try:
        import chromadb
        from langchain_community.vectorstores import Chroma
        
        _chroma_client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIR)
        embeddings = get_embeddings()
        
        _vectorstore = Chroma(
            client=_chroma_client,
            collection_name=settings.CHROMA_COLLECTION_NAME,
            embedding_function=embeddings,
        )
        
        logger.info(
            f"ChromaDB initialized at {settings.CHROMA_PERSIST_DIR}, "
            f"collection: {settings.CHROMA_COLLECTION_NAME}"
        )
        return _vectorstore
        
    except Exception as e:
        logger.error(f"Failed to initialize ChromaDB: {e}")
        raise


def add_documents(documents: list[Document]) -> list[str]:
    """Add documents to the vector store.
    
    Args:
        documents: List of LangChain Document objects
        
    Returns:
        List of document IDs
    """
    store = get_vectorstore()
    ids = [str(uuid.uuid4()) for _ in documents]
    store.add_documents(documents, ids=ids)
    logger.info(f"Added {len(documents)} documents to vector store")
    return ids


def search_documents(
    query: str,
    k: int = 5,
    filter_dict: Optional[dict] = None,
) -> list[tuple[Document, float]]:
    """Search for similar documents.
    
    Args:
        query: Search query string
        k: Number of results to return
        filter_dict: Optional metadata filter
        
    Returns:
        List of (Document, score) tuples
    """
    store = get_vectorstore()
    results = store.similarity_search_with_relevance_scores(
        query, k=k, filter=filter_dict
    )
    logger.info(f"Retrieved {len(results)} documents for query: {query[:50]}...")
    return results


def delete_documents(ids: list[str]) -> None:
    """Delete documents by their IDs."""
    store = get_vectorstore()
    store.delete(ids=ids)
    logger.info(f"Deleted {len(ids)} documents from vector store")


def get_collection_stats() -> dict:
    """Get statistics about the current collection."""
    try:
        store = get_vectorstore()
        collection = store._collection
        return {
            "total_documents": collection.count(),
            "collection_name": settings.CHROMA_COLLECTION_NAME,
        }
    except Exception as e:
        logger.error(f"Error getting collection stats: {e}")
        return {"total_documents": 0, "collection_name": settings.CHROMA_COLLECTION_NAME}
