"""Final response node: terminal node packing the output."""

from app.pipeline.state import PipelineState
from app.utils import logger

def final_response(state: PipelineState) -> dict:
    """Pack and log the final response from the pipeline."""
    generation = state.get("generation", "")
    logger.info(f"[FINAL RESPONSE] Packaging final pipeline output ({len(generation)} chars).")
    return {
        "pipeline_steps": ["final_response"]
    }
