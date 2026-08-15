from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import hashlib
import uuid
import datetime
import json
from pydantic import BaseModel

from backend.database import get_db, AuthenticityCertificate, ScanRecord
from backend.config import settings

router = APIRouter(prefix="/auth", tags=["Digital Media Authentication"])

class VerificationRequest(BaseModel):
    media_sha256: str
    certificate_id: str

@router.post("/certificate/issue")
async def issue_certificate(
    scan_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Issues a tamper-evident digital authenticity certificate for an analyzed media asset.
    """
    result = await db.execute(select(ScanRecord).where(ScanRecord.id == scan_id))
    record = result.scalars().first()
    if not record:
        raise HTTPException(status_code=404, detail="Scan record not found")

    cert_id = f"CERT-AUTH-{uuid.uuid4().hex[:10].upper()}"
    
    # Generate cryptographic signature payload
    payload = {
        "certificate_id": cert_id,
        "scan_id": scan_id,
        "media_sha256": record.sha256_hash,
        "filename": record.filename,
        "verdict": record.verdict,
        "confidence_score": record.confidence_score,
        "issued_at": datetime.datetime.utcnow().isoformat(),
        "issuer": "Deepfake Forensics Authority Node v1.0"
    }
    
    # Cryptographic hash signature
    signature_raw = f"{cert_id}:{record.sha256_hash}:{record.verdict}:{settings.JWT_SECRET}"
    signature_hash = hashlib.sha384(signature_raw.encode()).hexdigest()

    cert = AuthenticityCertificate(
        certificate_id=cert_id,
        scan_id=scan_id,
        media_sha256=record.sha256_hash,
        issuer="Deepfake Forensics Authority Node",
        digital_signature=signature_hash,
        verdict=record.verdict,
        metadata_payload=payload
    )
    db.add(cert)
    await db.commit()

    return {
        "status": "success",
        "certificate": {
            **payload,
            "digital_signature": signature_hash,
            "verification_url": f"/api/auth/certificate/{cert_id}"
        }
    }

@router.get("/certificate/{cert_id}")
async def get_certificate(
    cert_id: str,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(AuthenticityCertificate).where(AuthenticityCertificate.certificate_id == cert_id))
    cert = result.scalars().first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found or revoked")

    return {
        "certificate_id": cert.certificate_id,
        "scan_id": cert.scan_id,
        "media_sha256": cert.media_sha256,
        "issuer": cert.issuer,
        "digital_signature": cert.digital_signature,
        "verdict": cert.verdict,
        "payload": cert.metadata_payload,
        "issued_at": cert.issued_at.isoformat()
    }

@router.post("/verify")
async def verify_media_token(
    req: VerificationRequest,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(AuthenticityCertificate).where(AuthenticityCertificate.certificate_id == req.certificate_id))
    cert = result.scalars().first()
    if not cert:
        return {
            "is_valid": False,
            "message": "Certificate identifier does not exist in the public ledger."
        }

    # Verify SHA256 match
    if cert.media_sha256.lower() != req.media_sha256.lower():
        return {
            "is_valid": False,
            "message": "Hash mismatch: The provided media does not match the certificate cryptographic fingerprint. The file has been modified."
        }

    return {
        "is_valid": True,
        "message": "Cryptographic authenticity verified. Media fingerprint matches authoritative ledger.",
        "certificate": cert.metadata_payload
    }
