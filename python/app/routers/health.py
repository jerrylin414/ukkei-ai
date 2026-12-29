from fastapi import APIRouter, Depends

from app.config import Settings
from app.deps import get_cached_settings

router = APIRouter(tags=["health"])


@router.get("/health", summary="health check")
def health(settings: Settings = Depends(get_cached_settings)):
    return {"status": "ok", "mock_mode": settings.mock, "model": settings.model}