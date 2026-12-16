from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    dashboard,
    events,
    alerts,
    incidents,
    intelligence,
)

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(dashboard.router)
api_router.include_router(events.router)
api_router.include_router(alerts.router)
api_router.include_router(incidents.router)
api_router.include_router(intelligence.router)
