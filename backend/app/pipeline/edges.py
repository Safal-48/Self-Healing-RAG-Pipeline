"""Conditional edge functions for the LangGraph pipeline."""

from app.pipeline.state import PipelineState
from app.utils import logger

def decide_next_step(state: PipelineState) -> str:
    """Decide whether to end, rewrite, or return fallback.
    
    Returns:
        "final_response" if answer is grounded OR retries are exhausted
        "rewrite" if answer is not grounded and retries remain
    """
    is_grounded = state.get("is_grounded", True)
    critic_score = state.get("critic_score", 1.0)
    retry_count = state.get("retry_count", 0)
    max_retries = state.get("max_retries", 3)
    
    # Grounding score below threshold is considered insufficient information
    is_insufficient = not is_grounded or critic_score < 0.7
    
    if not is_insufficient:
        logger.info("[EDGE] Critic grounding check passed → final_response")
        return "final_response"
        
    if retry_count < max_retries:
        logger.info(f"[EDGE] Critic check failed (score {critic_score}), retry count {retry_count}/{max_retries} → rewrite")
        return "rewrite"
        
    logger.warning("[EDGE] Critic check failed and maximum retries exceeded → final_response (fallback)")
    return "final_response"
