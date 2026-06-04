"""FastAPI application entry point for the Self-Healing RAG Pipeline."""

import time
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.utils import logger

# Track startup time
_start_time = time.time()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: startup and shutdown events."""
    logger.info("Starting Self-Healing RAG Pipeline backend...")
    
    # Initialize vector store on startup
    try:
        from app.services.vectorstore import get_vectorstore
        get_vectorstore()
        logger.info("Vector store initialized successfully")
    except Exception as e:
        logger.warning(f"Vector store init deferred: {e}")
    
    # Pre-compile the pipeline
    try:
        from app.pipeline.graph import get_pipeline
        get_pipeline()
        logger.info("Pipeline compiled successfully")
    except Exception as e:
        logger.warning(f"Pipeline compilation deferred: {e}")
    
    yield
    
    logger.info("Shutting down Self-Healing RAG Pipeline backend...")


app = FastAPI(
    title="Self-Healing RAG Pipeline",
    description="AI-powered document Q&A with self-healing retrieval augmented generation",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
from app.routers import query, documents, pipeline, analytics

app.include_router(query.router, prefix="/api", tags=["Query"])
app.include_router(documents.router, prefix="/api", tags=["Documents"])
app.include_router(pipeline.router, prefix="/api", tags=["Pipeline"])
app.include_router(analytics.router, prefix="/api", tags=["Analytics"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    uptime = time.time() - _start_time
    return {
        "status": "healthy",
        "uptime_seconds": round(uptime, 2),
        "version": "1.0.0",
    }


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "name": "Self-Healing RAG Pipeline",
        "version": "1.0.0",
        "docs": "/docs",
    }
