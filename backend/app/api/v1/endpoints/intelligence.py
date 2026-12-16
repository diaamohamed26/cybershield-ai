import logging

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.dependencies import get_current_user
from app.models.user import User
from app.services.rag.generation import ask_rag
from app.services.rag.ingestion import ingest_knowledge_base


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/intelligence",
    tags=["Threat Intelligence RAG"],
)


class IntelligenceQuestion(BaseModel):
    question: str = Field(min_length=3, max_length=2000)


@router.post("/ask")
async def ask_intelligence(
    payload: IntelligenceQuestion,
    current_user: User = Depends(get_current_user),
):
    try:
        result = await ask_rag(payload.question)
        return {
            **result,
            "user_id": current_user.id,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        )

    except Exception as exc:
        logger.exception("Intelligence AI request failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI service could not process your question.",
        )


@router.post("/ingest")
async def ingest_intelligence(
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )

    try:
        return ingest_knowledge_base()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Knowledge ingestion failed.",
        )


@router.get("/knowledge")
async def intelligence_knowledge(
    current_user: User = Depends(get_current_user),
):
    from app.services.rag.vector_store import get_knowledge_collection

    collection = get_knowledge_collection()

    return {
        "collection": collection.name,
        "total_chunks": collection.count(),
        "user_id": current_user.id,
    }
