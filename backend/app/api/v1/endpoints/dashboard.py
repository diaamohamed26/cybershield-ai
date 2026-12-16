from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.security_event import SecurityEvent
from app.models.alert import Alert
from app.models.incident import Incident
from app.models.asset import Asset

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def owner_filter(model, user):
    """Admins see all records; regular users see their own records."""
    if user.role == "admin":
        return []
    return [model.user_id == user.id]


async def count_records(db, model, user, *conditions):
    query = select(func.count()).select_from(model)
    filters = owner_filter(model, user) + list(conditions)
    if filters:
        query = query.where(*filters)
    result = await db.execute(query)
    return result.scalar_one()


@router.get("/summary")
async def dashboard_summary(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    total_events = await count_records(db, SecurityEvent, user)
    active_threats = await count_records(
        db, Alert, user, Alert.status.notin_(["resolved", "closed"])
    )
    open_incidents = await count_records(
        db, Incident, user, Incident.status.notin_(["resolved", "closed"])
    )
    protected_assets = await count_records(
        db, Asset, user, Asset.status == "protected"
    )

    return {
        "total_events": total_events,
        "active_threats": active_threats,
        "open_incidents": open_incidents,
        "protected_assets": protected_assets,
    }


@router.get("/threat-activity")
async def threat_activity(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    now = datetime.utcnow()
    start = now.replace(minute=0, second=0, microsecond=0) - timedelta(hours=23)

    event_query = select(SecurityEvent.created_at).where(
        SecurityEvent.created_at >= start
    )
    alert_query = select(Alert.created_at).where(Alert.created_at >= start)

    if user.role != "admin":
        event_query = event_query.where(SecurityEvent.user_id == user.id)
        alert_query = alert_query.where(Alert.user_id == user.id)

    event_result = await db.execute(event_query)
    alert_result = await db.execute(alert_query)

    events_by_hour = {}
    alerts_by_hour = {}

    for (created_at,) in event_result.all():
        if created_at:
            hour = created_at.replace(minute=0, second=0, microsecond=0)
            events_by_hour[hour] = events_by_hour.get(hour, 0) + 1

    for (created_at,) in alert_result.all():
        if created_at:
            hour = created_at.replace(minute=0, second=0, microsecond=0)
            alerts_by_hour[hour] = alerts_by_hour.get(hour, 0) + 1

    return [
        {
            "time": (start + timedelta(hours=i)).strftime("%H:%M"),
            "events": events_by_hour.get(start + timedelta(hours=i), 0),
            "threats": alerts_by_hour.get(start + timedelta(hours=i), 0),
        }
        for i in range(24)
    ]


@router.get("/severity")
async def dashboard_severity(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = []
    for severity in ["critical", "high", "medium", "low"]:
        count = await count_records(
            db, Alert, user, func.lower(Alert.severity) == severity
        )
        result.append({"name": severity.capitalize(), "value": count})
    return result


@router.get("/recent-alerts")
async def recent_alerts(
    limit: int = Query(default=5, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Alert).order_by(Alert.created_at.desc()).limit(limit)

    if user.role != "admin":
        query = query.where(Alert.user_id == user.id)

    result = await db.execute(query)
    alerts = result.scalars().all()

    return [
        {
            "id": alert.id,
            "title": alert.title,
            "source_ip": alert.source_ip,
            "severity": alert.severity,
            "status": alert.status,
            "created_at": alert.created_at.isoformat() if alert.created_at else None,
        }
        for alert in alerts
    ]
