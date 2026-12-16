from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.alert import Alert
from app.models.user import User

router = APIRouter(prefix="/alerts", tags=["Security Alerts"])

Severity = Literal["critical", "high", "medium", "low"]
AlertStatus = Literal["new", "investigating", "resolved", "closed"]


class AlertCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    source_ip: str | None = Field(default=None, max_length=45)
    severity: Severity = "low"


class AlertStatusUpdate(BaseModel):
    status: AlertStatus


def serialize_alert(alert: Alert):
    return {
        "id": alert.id,
        "user_id": alert.user_id,
        "title": alert.title,
        "source_ip": alert.source_ip,
        "severity": alert.severity,
        "status": alert.status,
        "created_at": alert.created_at.isoformat() if alert.created_at else None,
    }


def owned_alerts_query(user: User):
    query = select(Alert)
    if user.role != "admin":
        query = query.where(Alert.user_id == user.id)
    return query


async def get_accessible_alert(
    alert_id: str,
    user: User,
    db: AsyncSession,
):
    query = owned_alerts_query(user).where(Alert.id == alert_id)
    result = await db.execute(query)
    alert = result.scalar_one_or_none()

    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found",
        )

    return alert


@router.get("")
async def list_alerts(
    search: str | None = None,
    severity: Severity | None = None,
    alert_status: AlertStatus | None = Query(default=None, alias="status"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = owned_alerts_query(user)

    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                Alert.title.ilike(term),
                Alert.source_ip.ilike(term),
            )
        )

    if severity:
        query = query.where(Alert.severity == severity)

    if alert_status:
        query = query.where(Alert.status == alert_status)

    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query) or 0

    result = await db.execute(
        query.order_by(Alert.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    alerts = result.scalars().all()

    return {
        "items": [serialize_alert(alert) for alert in alerts],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_alert(
    payload: AlertCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    alert = Alert(
        user_id=user.id,
        title=payload.title,
        source_ip=payload.source_ip,
        severity=payload.severity,
        status="new",
    )

    db.add(alert)
    await db.commit()
    await db.refresh(alert)

    return serialize_alert(alert)


@router.get("/{alert_id}")
async def get_alert(
    alert_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    alert = await get_accessible_alert(alert_id, user, db)
    return serialize_alert(alert)


@router.patch("/{alert_id}/status")
async def update_alert_status(
    alert_id: str,
    payload: AlertStatusUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    alert = await get_accessible_alert(alert_id, user, db)
    alert.status = payload.status
    await db.commit()
    await db.refresh(alert)

    return serialize_alert(alert)


@router.delete("/{alert_id}")
async def delete_alert(
    alert_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    alert = await get_accessible_alert(alert_id, user, db)
    await db.delete(alert)
    await db.commit()

    return {"message": "Alert deleted successfully"}
