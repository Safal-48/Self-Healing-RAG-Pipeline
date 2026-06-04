"""Hallucination check node: verifies generation is grounded in documents."""

from datetime import datetime
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from app.pipeline.state import PipelineState
from app.services.llm import get_structured_llm
from app.utils import logger


HALLUCINATION_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a hallucination detector. Determine if the AI-generated answer is grounded in the provided documents.
An answer is 'grounded' if all claims in the answer can be traced back to information in the documents.
An answer is 'not_grounded' if it contains information NOT present in the documents.

Respond with ONLY 'grounded' or 'not_grounded', nothing else."""),
    ("human", """Documents:
{documents}

AI Answer:
{answer}

Is this answer grounded in the documents?"""),
])


def check_hallucination(state: PipelineState) -> dict:
    """Check if the generated answer is grounded in the source documents.
    
    This is the final quality gate. If the answer contains hallucinations,
    the pipeline will trigger a re-generation with a stricter prompt.
    """
    generation = state.get("generation", "")
    documents = state.get("filtered_documents", [])
    
    if not documents or not generation:
        logger.warning("[HALLUCINATION] Skipping check - no documents or generation")
        return {
            "is_grounded": True,
            "pipeline_steps": ["hallucination_check:skipped"],
        }
    
    # Build document text for checking
    doc_text = "\n\n".join([doc.page_content[:500] for doc in documents[:5]])
    
    logger.info("[HALLUCINATION] Checking generation groundedness...")
    
    llm = get_structured_llm()
    chain = HALLUCINATION_PROMPT | llm | StrOutputParser()
    
    try:
        result = chain.invoke({
            "documents": doc_text[:4000],
            "answer": generation[:2000],
        }).strip().lower()
        
        is_grounded = result == "grounded"
        
        healing_events = []
        if not is_grounded:
            healing_events.append({
                "event_type": "hallucination_caught",
                "description": "Answer contained information not grounded in source documents",
                "node": "hallucination_check",
                "timestamp": datetime.utcnow().isoformat(),
                "details": {"check_result": result},
            })
        
        logger.info(f"[HALLUCINATION] Result: {result} (grounded={is_grounded})")
        
        return {
            "is_grounded": is_grounded,
            "pipeline_steps": [f"hallucination_check:{result}"],
            "healing_events": healing_events,
        }
        
    except Exception as e:
        logger.error(f"[HALLUCINATION] Error: {e}")
        # Fail-open: assume grounded on error
        return {
            "is_grounded": True,
            "pipeline_steps": ["hallucination_check:error"],
        }
