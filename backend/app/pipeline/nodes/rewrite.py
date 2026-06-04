"""Rewrite node: transforms query for better retrieval."""

from datetime import datetime
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from app.pipeline.state import PipelineState
from app.services.llm import get_llm
from app.utils import logger


REWRITE_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a query rewriting expert. The original query did not retrieve relevant documents.
Rewrite the query to be more specific, use different keywords, or rephrase it to improve retrieval.
Return ONLY the rewritten query, nothing else."""),
    ("human", "Original query: {query}\n\nRewrite this query for better document retrieval:"),
])


def rewrite_query(state: PipelineState) -> dict:
    """Rewrite the query to improve retrieval results.
    
    This is a self-healing action triggered when retrieved documents
    are deemed irrelevant by the grading node.
    """
    query = state["query"]
    retry_count = state.get("retry_count", 0)
    
    logger.info(f"[REWRITE] Rewriting query (attempt {retry_count + 1}): {query[:80]}...")
    
    llm = get_llm(temperature=0.3)
    chain = REWRITE_PROMPT | llm | StrOutputParser()
    
    try:
        rewritten = chain.invoke({"query": query}).strip()
        
        logger.info(f"[REWRITE] Rewritten to: {rewritten[:80]}...")
        
        return {
            "rewritten_query": rewritten,
            "retry_count": retry_count + 1,
            "pipeline_steps": [f"rewrite:attempt_{retry_count + 1}"],
            "healing_events": [{
                "event_type": "query_rewrite",
                "description": f"Query rewritten from '{query[:50]}...' to '{rewritten[:50]}...'",
                "node": "rewrite",
                "timestamp": datetime.utcnow().isoformat(),
                "details": {
                    "original_query": query,
                    "rewritten_query": rewritten,
                    "attempt": retry_count + 1,
                },
            }],
        }
        
    except Exception as e:
        logger.error(f"[REWRITE] Error: {e}")
        return {
            "rewritten_query": query,  # Fallback to original
            "retry_count": retry_count + 1,
            "pipeline_steps": ["rewrite:error"],
        }
