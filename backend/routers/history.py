from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, desc
from typing import Optional, List

from backend.database import get_db, ScanRecord

router = APIRouter(prefix="/history", tags=["Scan History & Analytics"])

@router.get("")
async def get_history(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    verdict: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(ScanRecord).order_by(desc(ScanRecord.created_at))
    if verdict:
        query = query.where(ScanRecord.verdict == verdict.upper())

    query = query.limit(limit).offset(offset)
    result = await db.execute(query)
    records = result.scalars().all()

    # Total count query
    count_query = select(func.count(ScanRecord.id))
    if verdict:
        count_query = count_query.where(ScanRecord.verdict == verdict.upper())
    total_result = await db.execute(count_query)
    total_count = total_result.scalar() or 0

    return {
        "total": total_count,
        "items": [
            {
                "id": r.id,
                "filename": r.filename,
                "file_size_bytes": r.file_size_bytes,
                "sha256_hash": r.sha256_hash,
                "verdict": r.verdict,
                "confidence_score": r.confidence_score,
                "quality_score": r.quality_score,
                "ela_anomaly_score": r.ela_anomaly_score,
                "frequency_anomaly_score": r.frequency_anomaly_score,
                "noise_inconsistency_score": r.noise_inconsistency_score,
                "processing_time_ms": r.processing_time_ms,
                "created_at": r.created_at.isoformat() if r.created_at else None,
                "source": r.source
            }
            for r in records
        ]
    }

@router.get("/stats")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    """Computes forensic analytics and detection metrics for dashboard."""
    # Count totals
    total_scans = (await db.execute(select(func.count(ScanRecord.id)))).scalar() or 0
    deepfakes_count = (await db.execute(select(func.count(ScanRecord.id)).where(ScanRecord.verdict == "DEEPFAKE"))).scalar() or 0
    real_count = (await db.execute(select(func.count(ScanRecord.id)).where(ScanRecord.verdict == "REAL"))).scalar() or 0
    uncertain_count = (await db.execute(select(func.count(ScanRecord.id)).where(ScanRecord.verdict == "UNCERTAIN"))).scalar() or 0

    avg_time = (await db.execute(select(func.avg(ScanRecord.processing_time_ms)))).scalar() or 0.0
    avg_quality = (await db.execute(select(func.avg(ScanRecord.quality_score)))).scalar() or 0.0

    return {
        "total_scans": total_scans,
        "deepfakes_detected": deepfakes_count,
        "real_media_verified": real_count,
        "uncertain_cases": uncertain_count,
        "deepfake_ratio": round((deepfakes_count / total_scans * 100), 1) if total_scans > 0 else 0.0,
        "avg_processing_time_ms": round(float(avg_time), 1),
        "avg_quality_score": round(float(avg_quality), 1)
    }

@router.delete("/{scan_id}")
async def delete_history_item(scan_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ScanRecord).where(ScanRecord.id == scan_id))
    record = result.scalars().first()
    if record:
        await db.delete(record)
        await db.commit()
    return {"status": "deleted", "scan_id": scan_id}
