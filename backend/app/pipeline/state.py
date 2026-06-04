"""Pipeline state schema for LangGraph."""

from typing import TypedDict, Annotated
from langchain_core.documents import Document


def add_to_list(existing: list, new: list) -> list:
    """Reducer that appends new items to existing list."""
    return existing + new


class PipelineState(TypedDict):
    """State object shared across all pipeline nodes.
    
    This acts as the 'whiteboard' that every node reads from and writes to.
    LangGraph manages state transitions automatically.
    """
    # Input
    query: str
    
    # Intermediate state
    rewritten_query: str
    documents: list[Document]
    filtered_documents: list[Document]
    
    # Output
    generation: str
    
    # Healing tracking
    healing_events: Annotated[list[dict], add_to_list]
    pipeline_steps: Annotated[list[str], add_to_list]
    
    # Control flow
    retry_count: int
    max_retries: int
    is_relevant: bool
    is_grounded: bool
    
    # Critic metrics
    critic_score: float
    hallucinations: list[str]
    unsupported_claims: list[str]
    missing_context: list[str]
