from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.incident import Incident
from app.models.user import User

router = APIRouter(prefix="/incidents", tags=["Incident Management"])

Severity = Literal["critical", "high", "medium", "low"]
IncidentStatus = Literal["open", "investigating", "resolved", "closed"]


class IncidentCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    severity: Severity = "medium"


class IncidentStatusUpdate(BaseModel):
    status: IncidentStatus


def serialize_incident(incident: Incident):
    return {
        "id": incident.id,
        "user_id": incident.user_id,
        "title": incident.title,
        "severity": incident.severity,
        "status": incident.status,
        "created_at": (
            incident.created_at.isoformat()
            if incident.created_at else None
        ),
        "resolved_at": (
            incident.resolved_at.isoformat()
            if incident.resolved_at else None
        ),
    }


def accessible_incidents_query(user: User):
    query = select(Incident)

    if user.role != "admin":
        query = query.where(Incident.user_id == user.id)

    return query


async def get_accessible_incident(
    incident_id: str,
    user: User,
    db: AsyncSession,
):
    query = accessible_incidents_query(user).where(
        Incident.id == incident_id
    )
    result = await db.execute(query)
    incident = result.scalar_one_or_none()

    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found",
        )

    return incident


@router.get("")
async def list_incidents(
    search: str | None = None,
    severity: Severity | None = None,
    incident_status: IncidentStatus | None = Query(
        default=None, alias="status"
    ),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = accessible_incidents_query(user)

    if search:
        query = query.where(
            Incident.title.ilike(f"%{search.strip()}%")
        )

    if severity:
        query = query.where(Incident.severity == severity)

    if incident_status:
        query = query.where(Incident.status == incident_status)

    total = await db.scalar(
        select(func.count()).select_from(query.subquery())
    ) or 0

    result = await db.execute(
        query.order_by(Incident.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    incidents = result.scalars().all()

    return {
        "items": [
            serialize_incident(incident)
            for incident in incidents
        ],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_incident(
    payload: IncidentCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    incident = Incident(
        user_id=user.id,
        title=payload.title.strip(),
        severity=payload.severity,
        status="open",
    )

    db.add(incident)
    await db.commit()
    await db.refresh(incident)

    return serialize_incident(incident)


@router.get("/{incident_id}")
async def get_incident(
    incident_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    incident = await get_accessible_incident(
        incident_id, user, db
    )
    return serialize_incident(incident)


@router.patch("/{incident_id}/status")
async def update_incident_status(
    incident_id: str,
    payload: IncidentStatusUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    incident = await get_accessible_incident(
        incident_id, user, db
    )

    incident.status = payload.status

    if payload.status == "resolved":
        if not incident.resolved_at:
            incident.resolved_at = datetime.utcnow()
    else:
        incident.resolved_at = None

    await db.commit()
    await db.refresh(incident)

    return serialize_incident(incident)


@router.delete("/{incident_id}")
async def delete_incident(
    incident_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    incident = await get_accessible_incident(
        incident_id, user, db
    )

    await db.delete(incident)
    await db.commit()

    return {"message": "Incident deleted successfully"}
