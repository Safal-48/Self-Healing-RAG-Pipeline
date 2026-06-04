"""Pipeline status and configuration endpoints."""

import time
from fastapi import APIRouter
from app.models import PipelineStatus, PipelineHealthStatus, PipelineConfigUpdate
from app.config import settings
from app.services.vectorstore import get_collection_stats
from app.utils import logger

router = APIRouter()

_start_time = time.time()
_pipeline_config = {
    "max_retries": settings.MAX_RETRIES,
    "relevance_threshold": settings.RELEVANCE_THRESHOLD,
    "top_k": settings.TOP_K_RESULTS,
    "llm_provider": settings.LLM_PROVIDER,
    "chunk_size": settings.CHUNK_SIZE,
    "chunk_overlap": settings.CHUNK_OVERLAP,
    "temperature": 0.2,
}


@router.get("/pipeline/status", response_model=PipelineStatus)
async def get_pipeline_status():
    """Get current pipeline health and status."""
    stats = get_collection_stats()
    uptime = time.time() - _start_time
    
    from app.routers.query import _query_history
    
    total_queries = len(_query_history)
    total_healing = sum(h.get("healing_events_count", 0) for h in _query_history)
    avg_latency = (
        sum(h.get("latency_ms", 0) for h in _query_history) / max(total_queries, 1)
    )
    
    # Determine health status
    if total_queries == 0:
        status = PipelineHealthStatus.HEALTHY
    elif total_healing / max(total_queries, 1) > 0.5:
        status = PipelineHealthStatus.HEALING
    else:
        status = PipelineHealthStatus.HEALTHY
    
    return PipelineStatus(
        status=status,
        total_documents=stats.get("total_documents", 0),
        total_queries=total_queries,
        total_healing_events=total_healing,
        avg_latency_ms=round(avg_latency, 2),
        uptime_seconds=round(uptime, 2),
        config=_pipeline_config,
    )


@router.get("/pipeline/config")
async def get_pipeline_config():
    """Get current pipeline configuration."""
    return {"config": _pipeline_config}


@router.put("/pipeline/config")
async def update_pipeline_config(update: PipelineConfigUpdate):
    """Update pipeline configuration."""
    updates = update.model_dump(exclude_none=True)
    _pipeline_config.update(updates)
    logger.info(f"Pipeline config updated: {updates}")
    return {"config": _pipeline_config, "updated": list(updates.keys())}
