from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.security_event import SecurityEvent

router = APIRouter(prefix="/events", tags=["Security Events"])

Severity = Literal["critical", "high", "medium", "low"]
EventStatus = Literal["new", "investigating", "resolved", "closed"]


class EventCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    event_type: str = Field(min_length=2, max_length=100)
    source_ip: str | None = Field(default=None, max_length=45)
    severity: Severity = "low"
    description: str | None = None


class EventStatusUpdate(BaseModel):
    status: EventStatus


def serialize_event(event: SecurityEvent):
    return {
        "id": event.id,
        "title": event.title,
        "event_type": event.event_type,
        "source_ip": event.source_ip,
        "severity": event.severity,
        "status": event.status,
        "description": event.description,
        "created_at": event.created_at.isoformat() if event.created_at else None,
        "user_id": event.user_id,
    }


def apply_ownership(query, user: User):
    if user.role != "admin":
        query = query.where(SecurityEvent.user_id == user.id)
    return query


async def get_accessible_event(
    event_id: str,
    db: AsyncSession,
    user: User,
):
    query = select(SecurityEvent).where(SecurityEvent.id == event_id)
    query = apply_ownership(query, user)

    result = await db.execute(query)
    event = result.scalar_one_or_none()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Security event not found",
        )

    return event


@router.get("")
async def list_events(
    search: str | None = Query(default=None, max_length=200),
    severity: Severity | None = None,
    event_status: EventStatus | None = Query(default=None, alias="status"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = apply_ownership(select(SecurityEvent), user)

    if severity:
        query = query.where(func.lower(SecurityEvent.severity) == severity)

    if event_status:
        query = query.where(func.lower(SecurityEvent.status) == event_status)

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                SecurityEvent.title.ilike(term),
                SecurityEvent.event_type.ilike(term),
                SecurityEvent.source_ip.ilike(term),
            )
        )

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar_one()

    query = (
        query.order_by(SecurityEvent.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    result = await db.execute(query)
    events = result.scalars().all()

    return {
        "items": [serialize_event(event) for event in events],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_event(
    payload: EventCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    event = SecurityEvent(
        user_id=user.id,
        title=payload.title.strip(),
        event_type=payload.event_type.strip(),
        source_ip=payload.source_ip.strip() if payload.source_ip else None,
        severity=payload.severity,
        status="new",
        description=payload.description,
    )

    db.add(event)
    await db.commit()
    await db.refresh(event)

    return serialize_event(event)


@router.get("/{event_id}")
async def get_event(
    event_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    event = await get_accessible_event(event_id, db, user)
    return serialize_event(event)


@router.patch("/{event_id}/status")
async def update_event_status(
    event_id: str,
    payload: EventStatusUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    event = await get_accessible_event(event_id, db, user)

    event.status = payload.status
    await db.commit()
    await db.refresh(event)

    return serialize_event(event)


@router.delete("/{event_id}")
async def delete_event(
    event_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    event = await get_accessible_event(event_id, db, user)

    await db.delete(event)
    await db.commit()

    return {"message": "Security event deleted successfully"}
