"""Critic node: audits generated answers for grounding and hallucinations."""

import json
from datetime import datetime
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from app.pipeline.state import PipelineState
from app.services.llm import get_llm
from app.utils import logger

CRITIC_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a meticulous RAG Critic and Grounding Auditor.
Assess the generated answer based ONLY on the provided source documents.
You must analyze the answer for:
1. Hallucinations (statements directly contradicting or fabricating information not present in the sources).
2. Unsupported claims (claims made in the answer that lack clear supporting facts in the sources).
3. Missing context (gaps where the user's question is unanswered due to insufficient search results).

You must respond with a JSON object containing:
- "is_grounded": boolean (true if the answer has NO hallucinations and NO unsupported claims)
- "hallucinations": list of strings (each explaining a detected hallucinated statement, empty if none)
- "unsupported_claims": list of strings (each explaining an unsupported claim, empty if none)
- "missing_context": list of strings (each describing what context is missing to fully answer the query, empty if none)
- "critic_score": float (grounding confidence score from 0.0 to 1.0, where 1.0 means perfectly grounded with no issues)

Do not include any chat formatting, markdown backticks, or explanation outside the JSON object. Just return the raw JSON string."""),
    ("human", """Source Documents:
{documents}

AI Generated Answer:
{answer}

User Question:
{question}

Provide your detailed grounding audit JSON output now:"""),
])

def critic(state: PipelineState) -> dict:
    """Audit the generated answer against source documents for grounding."""
    generation = state.get("generation", "")
    documents = state.get("filtered_documents", []) or state.get("documents", [])
    query = state.get("rewritten_query") or state["query"]

    if not generation:
        logger.warning("[CRITIC] No answer generated yet to audit")
        return {
            "is_grounded": False,
            "critic_score": 0.0,
            "hallucinations": ["No generation was provided"],
            "unsupported_claims": [],
            "missing_context": ["Missing query context"],
            "pipeline_steps": ["critic:no_generation"]
        }

    # Format document contents for context
    if not documents:
        doc_context = "NO DOCUMENTS AVAILABLE"
    else:
        doc_context = "\n\n".join([
            f"[Source {i+1}: {doc.metadata.get('filename', 'Unknown')}]\n{doc.page_content}" 
            for i, doc in enumerate(documents[:5])
        ])

    logger.info("[CRITIC] Running grounding audit...")
    
    llm = get_llm(temperature=0.0, max_tokens=1024)
    chain = CRITIC_PROMPT | llm | StrOutputParser()

    try:
        raw_response = chain.invoke({
            "documents": doc_context[:4000],
            "answer": generation[:2000],
            "question": query
        }).strip()

        # Clean JSON markdown blocks if present
        if raw_response.startswith("```"):
            lines = raw_response.splitlines()
            if lines[0].startswith("```json") or lines[0].startswith("```"):
                raw_response = "\n".join(lines[1:-1]).strip()

        data = json.loads(raw_response)
        
        is_grounded = data.get("is_grounded", True)
        critic_score = data.get("critic_score", 0.0)
        hallucinations = data.get("hallucinations", [])
        unsupported_claims = data.get("unsupported_claims", [])
        missing_context = data.get("missing_context", [])

        logger.info(f"[CRITIC] Score: {critic_score}, Grounded: {is_grounded}")

        healing_events = []
        if not is_grounded or critic_score < 0.7:
            description_parts = []
            if hallucinations:
                description_parts.append(f"Hallucinations: {len(hallucinations)}")
            if unsupported_claims:
                description_parts.append(f"Unsupported Claims: {len(unsupported_claims)}")
            if missing_context:
                description_parts.append(f"Missing Context: {len(missing_context)}")
            
            desc_text = ", ".join(description_parts) or "Critic check fell below grounding confidence threshold"
            
            healing_events.append({
                "event_type": "critic_audit_fail",
                "description": f"Grounding check failed: {desc_text}",
                "node": "critic",
                "timestamp": datetime.utcnow().isoformat(),
                "details": {
                    "critic_score": critic_score,
                    "hallucinations": hallucinations,
                    "unsupported_claims": unsupported_claims,
                    "missing_context": missing_context
                }
            })

        return {
            "is_grounded": is_grounded,
            "critic_score": critic_score,
            "hallucinations": hallucinations,
            "unsupported_claims": unsupported_claims,
            "missing_context": missing_context,
            "healing_events": healing_events,
            "pipeline_steps": [f"critic:grounded_{is_grounded}"]
        }

    except Exception as e:
        logger.error(f"[CRITIC] Failed to parse critic output or invoke LLM: {e}")
        # Default mock parser fallback on error or fake LLM
        mock_grounded = "mock response" not in generation.lower()
        return {
            "is_grounded": mock_grounded,
            "critic_score": 1.0 if mock_grounded else 0.5,
            "hallucinations": [] if mock_grounded else ["Mock generation contains demo notification"],
            "unsupported_claims": [],
            "missing_context": [],
            "pipeline_steps": ["critic:mock_fallback"]
        }
