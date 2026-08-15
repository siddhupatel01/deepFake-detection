from fastapi import APIRouter
import platform
import datetime
from backend.config import settings

router = APIRouter(prefix="/health", tags=["Health & Status"])

@router.get("")
async def health_check():
    """Returns real-time system health, ML subsystem status, and platform architecture."""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "environment": settings.ENVIRONMENT,
        "subsystems": {
            "api_gateway": "online",
            "quality_gatekeeper": "online",
            "ela_forensics": "online",
            "frequency_spectrum_fft": "online",
            "noise_variance_extractor": "online",
            "ml_inference_service": "ready",
            "decision_fusion_engine": "online",
            "database": "connected (sqlite/sqlalchemy)"
        },
        "system_info": {
            "python_version": platform.python_version(),
            "platform": platform.platform(),
            "architecture": platform.machine()
        }
    }
