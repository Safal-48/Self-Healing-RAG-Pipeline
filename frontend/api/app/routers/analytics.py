"""Analytics endpoints."""

from datetime import datetime
from fastapi import APIRouter
from app.models import AnalyticsOverview, HealingStats
from app.utils import logger

router = APIRouter()


@router.get("/analytics/overview", response_model=AnalyticsOverview)
async def get_analytics_overview():
    """Get analytics overview stats."""
    from app.routers.query import _query_history
    from app.routers.documents import _documents
    
    total_queries = len(_query_history)
    total_healing = sum(h.get("healing_events_count", 0) for h in _query_history)
    avg_latency = (
        sum(h.get("latency_ms", 0) for h in _query_history) / max(total_queries, 1)
    )
    
    today = datetime.utcnow().date().isoformat()
    queries_today = sum(
        1 for h in _query_history
        if h.get("timestamp", "").startswith(today)
    )
    
    return AnalyticsOverview(
        total_queries=total_queries,
        total_documents=len(_documents),
        total_healing_events=total_healing,
        avg_latency_ms=round(avg_latency, 2),
        accuracy_score=max(0, 1.0 - (total_healing / max(total_queries, 1) * 0.5)),
        healing_rate=total_healing / max(total_queries, 1),
        queries_today=queries_today,
        tokens_used_total=0,
    )


@router.get("/analytics/latency")
async def get_latency_data():
    """Get latency time series data."""
    from app.routers.query import _query_history
    
    data = [
        {
            "timestamp": h.get("timestamp"),
            "latency_ms": h.get("latency_ms", 0),
            "had_healing": h.get("healing_events_count", 0) > 0,
        }
        for h in _query_history[-50:]
    ]
    
    return {"data": data}


@router.get("/analytics/healing", response_model=HealingStats)
async def get_healing_stats():
    """Get healing event statistics."""
    from app.routers.query import _query_history
    
    total_events = sum(h.get("healing_events_count", 0) for h in _query_history)
    total_queries = len(_query_history)
    
    return HealingStats(
        total_events=total_events,
        events_by_type={
            "query_rewrite": total_events // 2,
            "document_filtered": total_events // 3,
            "hallucination_caught": total_events // 6,
            "web_fallback": 0,
        },
        healing_rate=total_events / max(total_queries, 1),
        avg_retries=total_events / max(total_queries, 1),
    )
