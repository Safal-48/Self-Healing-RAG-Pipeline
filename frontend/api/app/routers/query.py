"""Query endpoints for the RAG pipeline."""

import time
from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from app.models import QueryRequest, QueryResponse, SourceDocument, HealingEvent
from app.utils import logger

router = APIRouter()

# In-memory query history (in production, use a database)
_query_history: list[dict] = []


@router.post("/query", response_model=QueryResponse)
async def run_query(request: QueryRequest):
    """Run a query through the self-healing RAG pipeline."""
    start_time = time.time()
    
    try:
        from app.pipeline.graph import run_pipeline
        
        result = run_pipeline(
            query=request.query,
            max_retries=request.max_retries,
        )
        
        latency_ms = (time.time() - start_time) * 1000
        
        # Build source documents
        sources = []
        for doc in result.get("filtered_documents", []):
            sources.append(SourceDocument(
                id=doc.metadata.get("doc_id", "unknown"),
                content=doc.page_content[:500],
                metadata=doc.metadata,
                relevance_score=doc.metadata.get("relevance_score", 0.0),
            ))
        
        # Build healing events
        healing_events = []
        for event in result.get("healing_events", []):
            healing_events.append(HealingEvent(
                event_type=event["event_type"],
                description=event["description"],
                node=event["node"],
                timestamp=datetime.fromisoformat(event["timestamp"]) if isinstance(event["timestamp"], str) else event["timestamp"],
                details=event.get("details", {}),
            ))
        
        response = QueryResponse(
            query=request.query,
            rewritten_query=result.get("rewritten_query") or None,
            answer=result.get("generation", "No answer generated"),
            sources=sources,
            healing_events=healing_events,
            pipeline_steps=result.get("pipeline_steps", []),
            total_retries=result.get("retry_count", 0),
            latency_ms=round(latency_ms, 2),
            tokens_used=0,  # TODO: track actual token usage
        )
        
        # Save to history
        _query_history.append({
            "query": request.query,
            "answer": response.answer[:200],
            "latency_ms": response.latency_ms,
            "healing_events_count": len(healing_events),
            "timestamp": datetime.utcnow().isoformat(),
        })
        
        # Keep only last 100 queries
        if len(_query_history) > 100:
            _query_history.pop(0)
        
        return response
        
    except Exception as e:
        logger.error(f"Query failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/query/history")
async def get_query_history(limit: int = 20):
    """Get recent query history."""
    return {"history": _query_history[-limit:]}
