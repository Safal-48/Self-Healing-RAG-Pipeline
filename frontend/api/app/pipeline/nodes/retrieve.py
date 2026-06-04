"""Retrieve node: fetches relevant documents from ChromaDB."""

from datetime import datetime
from app.pipeline.state import PipelineState
from app.services.vectorstore import search_documents
from app.config import settings
from app.utils import logger


def retrieve(state: PipelineState) -> dict:
    """Retrieve documents from the vector store based on the query.
    
    Uses the rewritten query if available, otherwise the original query.
    """
    query = state.get("rewritten_query") or state["query"]
    top_k = settings.TOP_K_RESULTS
    
    logger.info(f"[RETRIEVE] Searching for: {query[:80]}...")
    
    try:
        results = search_documents(query=query, k=top_k)
        
        documents = []
        for doc, score in results:
            doc.metadata["relevance_score"] = score
            documents.append(doc)
        
        logger.info(f"[RETRIEVE] Found {len(documents)} documents")
        
        return {
            "documents": documents,
            "pipeline_steps": [f"retrieve:{len(documents)}_docs"],
        }
        
    except Exception as e:
        logger.error(f"[RETRIEVE] Error: {e}")
        return {
            "documents": [],
            "pipeline_steps": ["retrieve:error"],
            "healing_events": [{
                "event_type": "retry",
                "description": f"Retrieval failed: {str(e)}",
                "node": "retrieve",
                "timestamp": datetime.utcnow().isoformat(),
            }],
        }
