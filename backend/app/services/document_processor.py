"""Document processing: loading, splitting, and chunking."""

import os
import uuid
from typing import Optional
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config import settings
from app.utils import logger


def process_file(
    file_content: bytes,
    filename: str,
    file_type: str,
    metadata: Optional[dict] = None,
) -> list[Document]:
    """Process a file into chunked documents.
    
    Args:
        file_content: Raw file bytes
        filename: Original filename
        file_type: File extension (pdf, txt, md)
        metadata: Optional additional metadata
        
    Returns:
        List of chunked Document objects
    """
    metadata = metadata or {}
    doc_id = str(uuid.uuid4())
    
    # Extract text based on file type
    if file_type in ("txt", "text"):
        text = file_content.decode("utf-8", errors="replace")
    elif file_type == "md":
        text = file_content.decode("utf-8", errors="replace")
    elif file_type == "pdf":
        text = _extract_pdf_text(file_content)
    else:
        raise ValueError(f"Unsupported file type: {file_type}")
    
    if not text.strip():
        raise ValueError(f"No text content extracted from {filename}")
    
    # Split into chunks
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    
    chunks = splitter.split_text(text)
    
    # Create Document objects with metadata
    documents = []
    for i, chunk in enumerate(chunks):
        doc_metadata = {
            "doc_id": doc_id,
            "filename": filename,
            "file_type": file_type,
            "chunk_index": i,
            "total_chunks": len(chunks),
            "chunk_size": len(chunk),
            **metadata,
        }
        documents.append(Document(page_content=chunk, metadata=doc_metadata))
    
    logger.info(
        f"Processed '{filename}': {len(text)} chars → {len(chunks)} chunks "
        f"(size={settings.CHUNK_SIZE}, overlap={settings.CHUNK_OVERLAP})"
    )
    
    return documents


def _extract_pdf_text(content: bytes) -> str:
    """Extract text from PDF bytes."""
    try:
        from pypdf import PdfReader
        import io
        
        reader = PdfReader(io.BytesIO(content))
        text_parts = []
        
        for i, page in enumerate(reader.pages):
            page_text = page.extract_text() or ""
            if page_text.strip():
                text_parts.append(f"[Page {i + 1}]\n{page_text}")
        
        return "\n\n".join(text_parts)
        
    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        raise ValueError(f"Failed to extract text from PDF: {e}")


def get_supported_types() -> list[str]:
    """Return list of supported file types."""
    return ["pdf", "txt", "md", "text"]
