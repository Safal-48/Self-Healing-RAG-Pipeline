"""Generate node: produces an answer using retrieved context."""

from datetime import datetime
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from app.pipeline.state import PipelineState
from app.services.llm import get_llm
from app.utils import logger


GENERATE_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a helpful AI assistant. Answer the question based ONLY on the provided context.
If the context doesn't contain enough information, say so honestly.
Cite specific parts of the context when possible.
Be concise but thorough."""),
    ("human", """Context:
{context}

Question: {question}

Answer:"""),
])


def generate(state: PipelineState) -> dict:
    """Generate an answer using the filtered documents as context.
    
    Combines relevant document chunks into a context string and
    uses the LLM to produce a grounded answer.
    """
    query = state.get("rewritten_query") or state["query"]
    documents = state.get("filtered_documents", [])
    
    if not documents:
        logger.warning("[GENERATE] No documents available for generation")
        return {
            "generation": "I don't have enough information in my knowledge base to answer this question. Please try uploading relevant documents first.",
            "pipeline_steps": ["generate:no_context"],
        }
    
    # Build context from documents
    context_parts = []
    for i, doc in enumerate(documents):
        source = doc.metadata.get("filename", "Unknown")
        context_parts.append(f"[Source {i+1}: {source}]\n{doc.page_content}")
    
    context = "\n\n---\n\n".join(context_parts)
    
    logger.info(f"[GENERATE] Generating with {len(documents)} docs, context length: {len(context)}")
    
    llm = get_llm(temperature=0.2, max_tokens=2048)
    chain = GENERATE_PROMPT | llm | StrOutputParser()
    
    try:
        answer = chain.invoke({
            "context": context[:8000],  # Limit context length
            "question": query,
        })
        
        logger.info(f"[GENERATE] Generated answer: {len(answer)} chars")
        
        return {
            "generation": answer,
            "pipeline_steps": [f"generate:{len(answer)}_chars"],
        }
        
    except Exception as e:
        logger.error(f"[GENERATE] Error: {e}")
        return {
            "generation": f"An error occurred while generating the answer: {str(e)}",
            "pipeline_steps": ["generate:error"],
        }
