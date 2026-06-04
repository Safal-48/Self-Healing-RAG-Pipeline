"""Grade node: assesses document relevance using LLM-as-a-judge."""

from datetime import datetime
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from app.pipeline.state import PipelineState
from app.services.llm import get_structured_llm
from app.config import settings
from app.utils import logger


GRADE_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a relevance grader. Assess whether a document is relevant to a user question.
Give a binary score: 'yes' if the document contains information relevant to answering the question, 'no' otherwise.
Respond with ONLY 'yes' or 'no', nothing else."""),
    ("human", "Document:\n{document}\n\nQuestion: {question}"),
])


def grade_documents(state: PipelineState) -> dict:
    """Grade each retrieved document for relevance.
    
    Uses an LLM to assess whether each document is relevant to the query.
    Filters out irrelevant documents and logs healing events.
    """
    query = state.get("rewritten_query") or state["query"]
    documents = state.get("documents", [])
    
    if not documents:
        logger.warning("[GRADE] No documents to grade")
        return {
            "filtered_documents": [],
            "is_relevant": False,
            "pipeline_steps": ["grade:no_docs"],
        }
    
    logger.info(f"[GRADE] Grading {len(documents)} documents...")
    
    llm = get_structured_llm()
    chain = GRADE_PROMPT | llm | StrOutputParser()
    
    filtered_docs = []
    filtered_out = 0
    healing_events = []
    
    for doc in documents:
        try:
            score = chain.invoke({
                "document": doc.page_content[:1000],
                "question": query,
            }).strip().lower()
            
            if score == "yes":
                filtered_docs.append(doc)
            else:
                filtered_out += 1
                
        except Exception as e:
            logger.warning(f"[GRADE] Error grading document: {e}")
            # Keep document on error (fail-open)
            filtered_docs.append(doc)
    
    if filtered_out > 0:
        healing_events.append({
            "event_type": "document_filtered",
            "description": f"Filtered {filtered_out}/{len(documents)} irrelevant documents",
            "node": "grade",
            "timestamp": datetime.utcnow().isoformat(),
            "details": {"filtered_count": filtered_out, "kept_count": len(filtered_docs)},
        })
    
    is_relevant = len(filtered_docs) > 0
    
    logger.info(
        f"[GRADE] Kept {len(filtered_docs)}/{len(documents)} documents "
        f"(relevant={is_relevant})"
    )
    
    return {
        "filtered_documents": filtered_docs,
        "is_relevant": is_relevant,
        "pipeline_steps": [f"grade:{len(filtered_docs)}_relevant"],
        "healing_events": healing_events,
    }
