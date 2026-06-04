"""LangGraph pipeline definition: Self-Healing RAG."""

from langgraph.graph import StateGraph, END
from app.pipeline.state import PipelineState
from app.pipeline.nodes.retrieve import retrieve
from app.pipeline.nodes.generate import generate
from app.pipeline.nodes.critic import critic
from app.pipeline.nodes.retry_controller import retry_controller
from app.pipeline.nodes.rewrite import rewrite_query
from app.pipeline.nodes.final_response import final_response
from app.pipeline.edges import decide_next_step
from app.utils import logger


def build_pipeline() -> StateGraph:
    """Build and compile the self-healing RAG pipeline.
    
    Pipeline flow:
        retrieve → generate → critic → retry_controller → [decide_next_step]
            → final_response → END
            → rewrite (loops back to retrieve)
    """
    workflow = StateGraph(PipelineState)
    
    # 1. Register all nodes
    workflow.add_node("retrieve", retrieve)
    workflow.add_node("generate", generate)
    workflow.add_node("critic", critic)
    workflow.add_node("retry_controller", retry_controller)
    workflow.add_node("rewrite", rewrite_query)
    workflow.add_node("final_response", final_response)
    
    # 2. Set entry point
    workflow.set_entry_point("retrieve")
    
    # 3. Add simple sequential transitions
    workflow.add_edge("retrieve", "generate")
    workflow.add_edge("generate", "critic")
    workflow.add_edge("critic", "retry_controller")
    
    # 4. Add conditional decision edge
    workflow.add_conditional_edges(
        "retry_controller",
        decide_next_step,
        {
            "rewrite": "rewrite",
            "final_response": "final_response",
        },
    )
    
    # 5. Connect query rewriter back to retrieval loop
    workflow.add_edge("rewrite", "retrieve")
    
    # 6. Final response completes the graph
    workflow.add_edge("final_response", END)
    
    # Compile the graph
    compiled = workflow.compile()
    logger.info("Self-healing LangGraph pipeline compiled successfully with 6 nodes")
    
    return compiled


# Singleton pipeline instance
_pipeline = None


def get_pipeline():
    """Get or create the compiled pipeline."""
    global _pipeline
    if _pipeline is None:
        _pipeline = build_pipeline()
    return _pipeline


def run_pipeline(query: str, max_retries: int = 3) -> PipelineState:
    """Run the self-healing pipeline with a query.
    
    Args:
        query: User question
        max_retries: Maximum healing retries
        
    Returns:
        Final pipeline state with answer and healing events
    """
    pipeline = get_pipeline()
    
    initial_state = {
        "query": query,
        "rewritten_query": "",
        "documents": [],
        "filtered_documents": [],
        "generation": "",
        "healing_events": [],
        "pipeline_steps": [],
        "retry_count": 0,
        "max_retries": max_retries,
        "is_relevant": False,
        "is_grounded": False,
        "critic_score": 1.0,
        "hallucinations": [],
        "unsupported_claims": [],
        "missing_context": [],
    }
    
    logger.info(f"Running pipeline for query: {query[:80]}...")
    
    result = pipeline.invoke(initial_state)
    
    logger.info(
        f"Pipeline complete: {len(result.get('healing_events', []))} healing events, "
        f"{len(result.get('pipeline_steps', []))} steps"
    )
    
    return result
