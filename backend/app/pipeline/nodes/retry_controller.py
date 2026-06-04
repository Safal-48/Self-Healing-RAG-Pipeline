"""Retry controller node: checks if retries are exhausted and sets final fallback."""

from app.pipeline.state import PipelineState
from app.utils import logger

def retry_controller(state: PipelineState) -> dict:
    """Supervise retries. Overwrites generation if critic checks failed and retries are exhausted."""
    is_grounded = state.get("is_grounded", True)
    critic_score = state.get("critic_score", 1.0)
    retry_count = state.get("retry_count", 0)
    max_retries = state.get("max_retries", 3)

    logger.info(f"[RETRY CONTROLLER] Attempt {retry_count}/{max_retries}. Score: {critic_score}, Grounded: {is_grounded}")

    # Grounding score below threshold is considered insufficient information
    is_insufficient = not is_grounded or critic_score < 0.7

    if is_insufficient and retry_count >= max_retries:
        logger.warning("[RETRY CONTROLLER] Max retries exceeded and answer is still insufficient. Returning fallback message.")
        return {
            "generation": "I don't have enough information to answer reliably.",
            "pipeline_steps": ["retry_controller:max_retries_exceeded"]
        }

    return {
        "pipeline_steps": ["retry_controller:continue"]
    }
