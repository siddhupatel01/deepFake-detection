import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime, Text, Boolean, JSON
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import declarative_base, sessionmaker
from backend.config import settings

engine = create_async_engine(settings.DATABASE_URL, echo=False)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
Base = declarative_base()

class ScanRecord(Base):
    __tablename__ = "scan_records"

    id = Column(String(64), primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    sha256_hash = Column(String(64), index=True, nullable=False)
    
    # Primary Verdict: REAL, DEEPFAKE, UNCERTAIN
    verdict = Column(String(16), index=True, nullable=False)
    confidence_score = Column(Float, nullable=False) # 0.0 to 100.0
    quality_score = Column(Float, nullable=False)    # 0.0 to 100.0
    
    # Forensic Scores
    ela_anomaly_score = Column(Float, nullable=True)
    frequency_anomaly_score = Column(Float, nullable=True)
    noise_inconsistency_score = Column(Float, nullable=True)
    metadata_tamper_flag = Column(Boolean, default=False)
    
    # Full Forensic & Reasoning Payload
    forensic_details = Column(JSON, nullable=True)
    decision_reasoning = Column(Text, nullable=True)
    
    # Source
    source = Column(String(32), default="image_upload") # image_upload, live_frame, batch
    processing_time_ms = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class AuthenticityCertificate(Base):
    __tablename__ = "authenticity_certificates"

    certificate_id = Column(String(64), primary_key=True, index=True)
    scan_id = Column(String(64), index=True, nullable=False)
    media_sha256 = Column(String(64), index=True, nullable=False)
    issuer = Column(String(128), default="Deepfake Forensics Authority Node")
    digital_signature = Column(String(512), nullable=False)
    verdict = Column(String(16), nullable=False)
    metadata_payload = Column(JSON, nullable=False)
    issued_at = Column(DateTime, default=datetime.datetime.utcnow)

async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
