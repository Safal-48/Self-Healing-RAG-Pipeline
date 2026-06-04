"""Pydantic models for API request/response schemas."""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


# --- Enums ---

class PipelineNodeType(str, Enum):
    RETRIEVE = "retrieve"
    GRADE = "grade"
    REWRITE = "rewrite"
    GENERATE = "generate"
    HALLUCINATION_CHECK = "hallucination_check"
    WEB_SEARCH = "web_search"
    CRITIC = "critic"
    RETRY_CONTROLLER = "retry_controller"
    FINAL_RESPONSE = "final_response"


class HealingEventType(str, Enum):
    QUERY_REWRITE = "query_rewrite"
    DOCUMENT_FILTERED = "document_filtered"
    HALLUCINATION_CAUGHT = "hallucination_caught"
    WEB_FALLBACK = "web_fallback"
    RETRY = "retry"
    CRITIC_AUDIT_FAIL = "critic_audit_fail"


class PipelineHealthStatus(str, Enum):
    HEALTHY = "healthy"
    HEALING = "healing"
    DEGRADED = "degraded"
    ERROR = "error"


class DocumentStatus(str, Enum):
    PROCESSING = "processing"
    INDEXED = "indexed"
    ERROR = "error"


# --- Request Models ---

class QueryRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=2000, description="User query")
    top_k: int = Field(default=5, ge=1, le=20, description="Number of documents to retrieve")
    max_retries: int = Field(default=3, ge=1, le=10, description="Max healing retries")


class PipelineConfigUpdate(BaseModel):
    max_retries: Optional[int] = Field(None, ge=1, le=10)
    relevance_threshold: Optional[float] = Field(None, ge=0.0, le=1.0)
    top_k: Optional[int] = Field(None, ge=1, le=20)
    llm_provider: Optional[str] = Field(None, pattern="^(openai|gemini)$")
    temperature: Optional[float] = Field(None, ge=0.0, le=2.0)


# --- Response Models ---

class SourceDocument(BaseModel):
    id: str
    content: str
    metadata: dict = Field(default_factory=dict)
    relevance_score: float = 0.0


class HealingEvent(BaseModel):
    event_type: HealingEventType
    description: str
    node: PipelineNodeType
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    details: dict = Field(default_factory=dict)


class QueryResponse(BaseModel):
    query: str
    rewritten_query: Optional[str] = None
    answer: str
    sources: list[SourceDocument] = Field(default_factory=list)
    healing_events: list[HealingEvent] = Field(default_factory=list)
    pipeline_steps: list[str] = Field(default_factory=list)
    total_retries: int = 0
    latency_ms: float = 0.0
    tokens_used: int = 0
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class DocumentInfo(BaseModel):
    id: str
    filename: str
    file_type: str
    chunk_count: int = 0
    status: DocumentStatus = DocumentStatus.PROCESSING
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)
    file_size: int = 0
    metadata: dict = Field(default_factory=dict)


class DocumentDetail(DocumentInfo):
    chunks: list[dict] = Field(default_factory=list)


class PipelineStatus(BaseModel):
    status: PipelineHealthStatus = PipelineHealthStatus.HEALTHY
    total_documents: int = 0
    total_queries: int = 0
    total_healing_events: int = 0
    avg_latency_ms: float = 0.0
    uptime_seconds: float = 0.0
    last_query_at: Optional[datetime] = None
    config: dict = Field(default_factory=dict)


class AnalyticsOverview(BaseModel):
    total_queries: int = 0
    total_documents: int = 0
    total_healing_events: int = 0
    avg_latency_ms: float = 0.0
    accuracy_score: float = 0.0
    healing_rate: float = 0.0
    queries_today: int = 0
    tokens_used_total: int = 0


class LatencyDataPoint(BaseModel):
    timestamp: datetime
    latency_ms: float
    had_healing: bool = False


class HealingStats(BaseModel):
    total_events: int = 0
    events_by_type: dict = Field(default_factory=dict)
    healing_rate: float = 0.0
    avg_retries: float = 0.0
    recent_events: list[HealingEvent] = Field(default_factory=list)
