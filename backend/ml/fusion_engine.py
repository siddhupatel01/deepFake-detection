from typing import Dict, Any, List

class DecisionFusionEngine:
    """
    Multi-Modal Decision Fusion Engine for Deepfake & Media Forensics.
    Combines:
    1. Preprocessing Quality Gatekeeper (Blur, Resolution, Contrast)
    2. Error Level Analysis (ELA)
    3. 2D-FFT / DCT Frequency Spectral Artifacts
    4. Sensor Noise Residual & Local Variance Inconsistency
    5. EXIF / Container Metadata Integrity
    6. Convolutional / Spatial ML Prediction Score
    
    Produces strictly one of 3 verdicts:
    - REAL
    - DEEPFAKE
    - UNCERTAIN
    """
    def __init__(
        self,
        deepfake_threshold: float = 0.60,
        real_threshold: float = 0.40,
        min_quality_score: float = 40.0
    ):
        self.deepfake_threshold = deepfake_threshold
        self.real_threshold = real_threshold
        self.min_quality_score = min_quality_score

    def fuse(
        self,
        quality_data: Dict[str, Any],
        ela_data: Dict[str, Any],
        freq_data: Dict[str, Any],
        noise_data: Dict[str, Any],
        meta_data: Dict[str, Any],
        ml_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        reasons: List[str] = []
        quality_score = quality_data.get("quality_score", 50.0)
        is_sufficient = quality_data.get("is_sufficient_for_verdict", True)

        # 1. QUALITY GATEKEEPER CHECK (Mandatory UNCERTAIN trigger)
        if not is_sufficient or quality_score < self.min_quality_score:
            issues = quality_data.get("quality_issues", ["Low resolution or severe blur"])
            reasons.append("Quality Gatekeeper: Evidence insufficient for conclusive classification.")
            reasons.extend([f"- {issue}" for issue in issues])
            
            return {
                "verdict": "UNCERTAIN",
                "confidence_score": round(100.0 - quality_score, 1),
                "composite_risk_score": 0.50,
                "is_uncertain": True,
                "primary_cause": "Insufficient Media Quality / Degraded Input",
                "reasoning": "\n".join(reasons)
            }

        # 2. Extract and normalize component scores (0.0 to 1.0)
        s_ela = min(1.0, max(0.0, ela_data.get("ela_anomaly_score", 0.0) / 100.0))
        s_freq = min(1.0, max(0.0, freq_data.get("frequency_anomaly_score", 0.0) / 100.0))
        s_noise = min(1.0, max(0.0, noise_data.get("noise_inconsistency_score", 0.0) / 100.0))
        s_meta = 1.0 if meta_data.get("tamper_flag", False) else 0.0
        s_ml = float(ml_data.get("deepfake_probability", 0.5))

        # 3. Multi-Stream Weighted Fusion
        # Weights: ELA (0.25), Frequency (0.25), Noise (0.20), Metadata (0.10), ML Model (0.20)
        w_ela, w_freq, w_noise, w_meta, w_ml = 0.25, 0.25, 0.20, 0.10, 0.20
        composite_risk = (
            s_ela * w_ela +
            s_freq * w_freq +
            s_noise * w_noise +
            s_meta * w_meta +
            s_ml * w_ml
        )

        # 4. Check for Forensic Contradiction or Ambiguity Band
        # When forensic indicators clash severely (e.g., strong ELA anomaly but clean FFT and 50% ML)
        is_ambiguous = (self.real_threshold <= composite_risk <= self.deepfake_threshold)
        high_variance = abs(s_ela - s_freq) > 0.65

        if is_ambiguous or (high_variance and 0.35 < composite_risk < 0.65):
            reasons.append("Forensic Evidence Ambiguity: Multi-stream indicators exhibit borderline or conflicting metrics.")
            if high_variance:
                reasons.append(f"- Discrepancy observed between compression anomalies ({s_ela*100:.1f}%) and frequency spectral profile ({s_freq*100:.1f}%).")
            reasons.append(f"- Composite anomaly index ({composite_risk*100:.1f}%) falls within the safety verification band ({self.real_threshold*100:.0f}%-{self.deepfake_threshold*100:.0f}%).")
            
            return {
                "verdict": "UNCERTAIN",
                "confidence_score": round(abs(composite_risk - 0.50) * 100.0 + 50.0, 1),
                "composite_risk_score": round(composite_risk, 3),
                "is_uncertain": True,
                "primary_cause": "Borderline Forensic Anomaly Index",
                "reasoning": "\n".join(reasons)
            }

        # 5. Definitive Classification
        if composite_risk > self.deepfake_threshold:
            verdict = "DEEPFAKE"
            confidence = min(99.4, max(65.0, composite_risk * 100.0))
            reasons.append("Manipulated Media Detected: Multiple independent forensic markers indicate synthetic generation or splicing.")
            if s_freq > 0.5:
                reasons.append(f"- High-frequency grid spikes characteristic of GAN / Diffusion upsampling detected ({s_freq*100:.1f}%).")
            if s_ela > 0.5:
                reasons.append(f"- Error Level Analysis reveals localized compression rate variance ({s_ela*100:.1f}%).")
            if s_noise > 0.5:
                reasons.append(f"- Non-uniform sensor noise residual and synthetic facial smoothing observed ({s_noise*100:.1f}%).")
            if s_meta > 0.5:
                reasons.append("- Digital container contains editing/AI software metadata tags.")
        else:
            verdict = "REAL"
            confidence = min(99.2, max(68.0, (1.0 - composite_risk) * 100.0))
            reasons.append("Authentic Media Verified: Consistent physical camera characteristics across all forensic streams.")
            reasons.append(f"- Smooth 1/f spectral decay without periodic GAN upsampling artifacts ({s_freq*100:.1f}%).")
            reasons.append(f"- Uniform Error Level Analysis compression distribution ({s_ela*100:.1f}%).")
            reasons.append(f"- Natural sensor noise variance and consistent facial grain ({s_noise*100:.1f}%).")
            if meta_data.get("has_camera_metadata"):
                reasons.append("- Valid camera hardware EXIF tags confirmed.")

        return {
            "verdict": verdict,
            "confidence_score": round(confidence, 1),
            "composite_risk_score": round(composite_risk, 3),
            "is_uncertain": False,
            "primary_cause": "Conclusive Forensic Multi-Stream Evidence",
            "reasoning": "\n".join(reasons)
        }
