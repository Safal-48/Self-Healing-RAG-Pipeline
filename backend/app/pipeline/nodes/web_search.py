"""Web search fallback node: searches the web when internal retrieval fails."""

from datetime import datetime
from langchain_core.documents import Document
from app.pipeline.state import PipelineState
from app.utils import logger


def web_search(state: PipelineState) -> dict:
    """Search the web as a fallback when internal documents are insufficient.
    
    Uses DuckDuckGo search to find relevant information externally.
    """
    query = state.get("rewritten_query") or state["query"]
    
    logger.info(f"[WEB_SEARCH] Searching web for: {query[:80]}...")
    
    try:
        from duckduckgo_search import DDGS
        
        with DDGS() as ddgs:
            results = list(ddgs.text(query, max_results=3))
        
        documents = []
        for r in results:
            doc = Document(
                page_content=f"{r.get('title', '')}\n{r.get('body', '')}",
                metadata={
                    "source": r.get("href", "web"),
                    "filename": "web_search",
                    "file_type": "web",
                },
            )
            documents.append(doc)
        
        logger.info(f"[WEB_SEARCH] Found {len(documents)} web results")
        
        return {
            "filtered_documents": documents,
            "is_relevant": len(documents) > 0,
            "pipeline_steps": [f"web_search:{len(documents)}_results"],
            "healing_events": [{
                "event_type": "web_fallback",
                "description": f"Fell back to web search, found {len(documents)} results",
                "node": "web_search",
                "timestamp": datetime.utcnow().isoformat(),
                "details": {"query": query, "result_count": len(documents)},
            }],
        }
        
    except Exception as e:
        logger.error(f"[WEB_SEARCH] Error: {e}")
        return {
            "filtered_documents": [],
            "is_relevant": False,
            "pipeline_steps": ["web_search:error"],
        }
