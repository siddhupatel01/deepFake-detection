from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from PIL import Image
import numpy as np
import io
import time
import uuid
import base64

from backend.database import get_db, ScanRecord
from backend.preprocessing.quality_checker import QualityChecker
from backend.preprocessing.face_detector import FaceDetector
from backend.preprocessing.normalizer import ImageNormalizer
from backend.forensics.ela_analyzer import ELAAnalyzer
from backend.forensics.frequency_analyzer import FrequencyAnalyzer
from backend.forensics.noise_analyzer import NoiseAnalyzer
from backend.forensics.metadata_analyzer import MetadataAnalyzer
from backend.ml.inference_service import MLInferenceService
from backend.ml.fusion_engine import DecisionFusionEngine

router = APIRouter(prefix="/detection", tags=["Deepfake Detection"])

quality_checker = QualityChecker()
face_detector = FaceDetector()
normalizer = ImageNormalizer()
ela_analyzer = ELAAnalyzer()
frequency_analyzer = FrequencyAnalyzer()
noise_analyzer = NoiseAnalyzer()
metadata_analyzer = MetadataAnalyzer()
ml_service = MLInferenceService()
fusion_engine = DecisionFusionEngine()

@router.post("/image")
async def analyze_image(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Full-Pipeline Image Forensic Analysis:
    Image -> Quality Precheck -> Face Detection -> Forensic Multi-Stream -> ML Scoring -> Decision Fusion -> Store & Return
    """
    start_time = time.time()
    
    # 1. Read Bytes & Load PIL Image
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
        
    try:
        pil_img = Image.open(io.BytesIO(contents))
        img_np = np.array(pil_img.convert('RGB'))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image format: {str(e)}")

    # 2. Preprocessing & Quality Gatekeeper
    quality_result = quality_checker.evaluate(img_np)
    
    # 3. Face ROI Isolation
    faces = face_detector.detect_faces(img_np)
    face_crops = []
    for f in faces:
        b = f["padded_bbox"]
        face_crops.append(img_np[b["y1"]:b["y2"], b["x1"]:b["x2"]])

    # 4. Forensic Multi-Stream Analysis
    ela_result = ela_analyzer.analyze(pil_img)
    freq_result = frequency_analyzer.analyze(img_np)
    noise_result = noise_analyzer.analyze(img_np)
    meta_result = metadata_analyzer.analyze(pil_img, contents)

    # 5. ML Neural Scoring
    ml_result = ml_service.run_inference(face_crops, img_np)

    # 6. Decision Fusion (REAL / DEEPFAKE / UNCERTAIN)
    fusion_result = fusion_engine.fuse(
        quality_data=quality_result,
        ela_data=ela_result,
        freq_data=freq_result,
        noise_data=noise_result,
        meta_data=meta_result,
        ml_data=ml_result
    )

    elapsed_ms = (time.time() - start_time) * 1000.0
    scan_id = f"SCAN-{uuid.uuid4().hex[:12].upper()}"

    # 7. Persist to Database
    record = ScanRecord(
        id=scan_id,
        filename=file.filename or "unknown.jpg",
        file_size_bytes=len(contents),
        sha256_hash=meta_result["sha256_hash"],
        verdict=fusion_result["verdict"],
        confidence_score=fusion_result["confidence_score"],
        quality_score=quality_result["quality_score"],
        ela_anomaly_score=ela_result["ela_anomaly_score"],
        frequency_anomaly_score=freq_result["frequency_anomaly_score"],
        noise_inconsistency_score=noise_result["noise_inconsistency_score"],
        metadata_tamper_flag=meta_result["tamper_flag"],
        decision_reasoning=fusion_result["reasoning"],
        processing_time_ms=elapsed_ms,
        source="image_upload",
        forensic_details={
            "faces_detected": len(faces),
            "quality": quality_result,
            "ela": {k: v for k, v in ela_result.items() if k != "ela_visualization_b64"},
            "frequency": {k: v for k, v in freq_result.items() if k != "spectrum_visualization_b64"},
            "noise": {k: v for k, v in noise_result.items() if k != "noise_map_visualization_b64"},
            "metadata": meta_result,
            "ml_inference": ml_result
        }
    )
    db.add(record)
    await db.commit()

    return {
        "scan_id": scan_id,
        "filename": file.filename,
        "verdict": fusion_result["verdict"],
        "confidence_score": fusion_result["confidence_score"],
        "quality_score": quality_result["quality_score"],
        "is_uncertain": fusion_result["is_uncertain"],
        "primary_cause": fusion_result["primary_cause"],
        "reasoning": fusion_result["reasoning"],
        "processing_time_ms": round(elapsed_ms, 2),
        "faces_detected": len(faces),
        "face_bounding_boxes": [f["bbox"] for f in faces],
        "forensics": {
            "quality": quality_result,
            "ela": ela_result,
            "frequency": freq_result,
            "noise": noise_result,
            "metadata": meta_result,
            "ml_model": ml_result
        }
    }

@router.post("/live-frame")
async def analyze_live_frame(
    frame_b64: str = Form(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Lightweight fast-path frame forensic analysis for live webcam streams.
    """
    start_time = time.time()
    try:
        # Strip data URL prefix if present
        if "," in frame_b64:
            frame_b64 = frame_b64.split(",")[1]
        raw_bytes = base64.b64decode(frame_b64)
        pil_img = Image.open(io.BytesIO(raw_bytes))
        img_np = np.array(pil_img.convert('RGB'))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 frame: {str(e)}")

    quality_result = quality_checker.evaluate(img_np)
    freq_result = frequency_analyzer.analyze(img_np)
    noise_result = noise_analyzer.analyze(img_np)
    ml_result = ml_service.run_inference([], img_np)

    # Simplified fast ELA
    ela_result = ela_analyzer.analyze(pil_img)
    meta_result = {"sha256_hash": "live-stream-frame", "tamper_flag": False, "has_camera_metadata": True}

    fusion_result = fusion_engine.fuse(
        quality_data=quality_result,
        ela_data=ela_result,
        freq_data=freq_result,
        noise_data=noise_result,
        meta_data=meta_result,
        ml_data=ml_result
    )

    elapsed_ms = (time.time() - start_time) * 1000.0

    return {
        "timestamp": time.time(),
        "verdict": fusion_result["verdict"],
        "confidence_score": fusion_result["confidence_score"],
        "quality_score": quality_result["quality_score"],
        "processing_time_ms": round(elapsed_ms, 2),
        "frequency_anomaly": freq_result["frequency_anomaly_score"],
        "noise_anomaly": noise_result["noise_inconsistency_score"],
        "ela_anomaly": ela_result["ela_anomaly_score"]
    }
