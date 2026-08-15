import pytest
import numpy as np
from PIL import Image
import io

from backend.preprocessing.quality_checker import QualityChecker
from backend.forensics.ela_analyzer import ELAAnalyzer
from backend.forensics.frequency_analyzer import FrequencyAnalyzer
from backend.forensics.noise_analyzer import NoiseAnalyzer
from backend.ml.fusion_engine import DecisionFusionEngine

def test_quality_checker_good_image():
    checker = QualityChecker()
    # Create sharp synthetic gradient image
    img = np.zeros((300, 300, 3), dtype=np.uint8)
    for i in range(300):
        img[i, :, :] = (i % 255)
    
    result = checker.evaluate(img)
    assert result["quality_score"] > 30.0
    assert "resolution" in result

def test_quality_checker_blurry_image_triggers_uncertain():
    checker = QualityChecker()
    # Low-contrast, tiny image
    blurry_img = np.full((64, 64, 3), 128, dtype=np.uint8)
    result = checker.evaluate(blurry_img)
    assert result["is_sufficient_for_verdict"] == False

def test_ela_analyzer():
    analyzer = ELAAnalyzer(quality=90)
    pil_img = Image.new("RGB", (200, 200), color=(100, 150, 200))
    result = analyzer.analyze(pil_img)
    assert "ela_anomaly_score" in result
    assert "ela_visualization_b64" in result

def test_decision_fusion_uncertainty_trigger():
    engine = DecisionFusionEngine()
    
    # Degraded image quality scenario
    poor_quality = {
        "quality_score": 25.0,
        "is_sufficient_for_verdict": False,
        "quality_issues": ["Severe blur detected"]
    }
    dummy = {"ela_anomaly_score": 10.0, "frequency_anomaly_score": 10.0, "noise_inconsistency_score": 10.0, "tamper_flag": False}
    ml_dummy = {"deepfake_probability": 0.1}

    decision = engine.fuse(poor_quality, dummy, dummy, dummy, dummy, ml_dummy)
    assert decision["verdict"] == "UNCERTAIN"
    assert decision["is_uncertain"] == True
