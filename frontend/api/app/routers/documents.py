"""Document management endpoints."""

import uuid
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models import DocumentInfo, DocumentStatus
from app.services.document_processor import process_file, get_supported_types
from app.services.vectorstore import add_documents, get_collection_stats, delete_documents
from app.utils import logger

router = APIRouter()

# In-memory document registry (in production, use a database)
_documents: dict[str, DocumentInfo] = {}


@router.post("/documents/upload", response_model=DocumentInfo)
async def upload_document(file: UploadFile = File(...)):
    """Upload and process a document for RAG."""
    # Validate file type
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")
    
    file_ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    supported = get_supported_types()
    
    if file_ext not in supported:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file_ext}. Supported: {supported}"
        )
    
    try:
        content = await file.read()
        doc_id = str(uuid.uuid4())
        
        # Create document info
        doc_info = DocumentInfo(
            id=doc_id,
            filename=file.filename,
            file_type=file_ext,
            status=DocumentStatus.PROCESSING,
            file_size=len(content),
        )
        _documents[doc_id] = doc_info
        
        # Process and chunk the document
        chunks = process_file(
            file_content=content,
            filename=file.filename,
            file_type=file_ext,
            metadata={"doc_id": doc_id},
        )
        
        # Add to vector store
        chunk_ids = add_documents(chunks)
        
        # Update document info
        doc_info.chunk_count = len(chunks)
        doc_info.status = DocumentStatus.INDEXED
        doc_info.metadata = {
            "chunk_ids": chunk_ids,
            "avg_chunk_size": sum(len(c.page_content) for c in chunks) // max(len(chunks), 1),
        }
        
        logger.info(f"Document uploaded: {file.filename} → {len(chunks)} chunks")
        return doc_info
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Document upload failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/documents")
async def list_documents():
    """List all uploaded documents."""
    return {"documents": list(_documents.values())}


@router.get("/documents/{doc_id}")
async def get_document(doc_id: str):
    """Get document details."""
    if doc_id not in _documents:
        raise HTTPException(status_code=404, detail="Document not found")
    return _documents[doc_id]


@router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a document and its embeddings."""
    if doc_id not in _documents:
        raise HTTPException(status_code=404, detail="Document not found")
    
    doc = _documents[doc_id]
    chunk_ids = doc.metadata.get("chunk_ids", [])
    
    if chunk_ids:
        try:
            delete_documents(chunk_ids)
        except Exception as e:
            logger.warning(f"Error deleting chunks: {e}")
    
    del _documents[doc_id]
    return {"message": f"Document {doc_id} deleted", "chunks_removed": len(chunk_ids)}


@router.get("/documents/stats/overview")
async def document_stats():
    """Get document statistics."""
    stats = get_collection_stats()
    return {
        "total_documents": len(_documents),
        "total_chunks": stats.get("total_documents", 0),
        "indexed": sum(1 for d in _documents.values() if d.status == DocumentStatus.INDEXED),
        "processing": sum(1 for d in _documents.values() if d.status == DocumentStatus.PROCESSING),
    }
