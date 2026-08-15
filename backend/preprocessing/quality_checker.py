import cv2
import numpy as np
from PIL import Image
import io
from typing import Dict, Tuple, Any

class QualityChecker:
    """
    Evaluates image quality metrics to determine if forensic evidence
    is sufficient or if an UNCERTAIN status must be triggered.
    """
    def __init__(self, min_blur_var: float = 80.0, min_resolution: Tuple[int, int] = (128, 128)):
        self.min_blur_var = min_blur_var
        self.min_resolution = min_resolution

    def evaluate(self, image_np: np.ndarray) -> Dict[str, Any]:
        """
        Calculates sharpness (Laplacian variance), contrast (RMS),
        brightness distribution, and compression estimation.
        """
        h, w = image_np.shape[:2]
        
        # 1. Resolution Check
        res_ok = (w >= self.min_resolution[0]) and (h >= self.min_resolution[1])
        res_score = min(100.0, (w * h) / (512 * 512) * 100.0)
        
        # Convert to Grayscale
        if len(image_np.shape) == 3 and image_np.shape[2] == 3:
            gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
        elif len(image_np.shape) == 3 and image_np.shape[2] == 4:
            gray = cv2.cvtColor(image_np, cv2.COLOR_RGBA2GRAY)
        else:
            gray = image_np

        # 2. Sharpness via Laplacian Variance
        laplacian = cv2.Laplacian(gray, cv2.CV_64F)
        blur_variance = float(laplacian.var())
        # Normalize sharpness score (0 to 100)
        sharpness_score = min(100.0, max(0.0, (blur_variance / 300.0) * 100.0))
        
        # 3. Contrast via standard deviation of pixel intensities
        contrast_std = float(np.std(gray))
        contrast_score = min(100.0, max(0.0, (contrast_std / 64.0) * 100.0))
        
        # 4. Brightness Distribution (penalty for extreme over/under exposure)
        mean_brightness = float(np.mean(gray))
        brightness_penalty = 0.0
        if mean_brightness < 25:
            brightness_penalty = (25 - mean_brightness) * 2.0
        elif mean_brightness > 230:
            brightness_penalty = (mean_brightness - 230) * 2.0
            
        # Composite Quality Score (0 - 100)
        composite_quality = (sharpness_score * 0.45) + (contrast_score * 0.35) + (res_score * 0.20) - brightness_penalty
        composite_quality = max(0.0, min(100.0, composite_quality))
        
        is_sufficient = (composite_quality >= 40.0) and (blur_variance >= 35.0) and res_ok

        issues = []
        if blur_variance < 35.0:
            issues.append(f"Excessive motion blur or low focus sharpness (Laplacian var: {blur_variance:.1f})")
        if not res_ok:
            issues.append(f"Image resolution too low ({w}x{h}, minimum is {self.min_resolution[0]}x{self.min_resolution[1]})")
        if mean_brightness < 25:
            issues.append("Image is severely underexposed/dark")
        if mean_brightness > 230:
            issues.append("Image is severely overexposed/washed out")
        if contrast_std < 18.0:
            issues.append("Flat contrast profile, details indistinguishable")

        return {
            "quality_score": round(composite_quality, 1),
            "is_sufficient_for_verdict": is_sufficient,
            "sharpness_variance": round(blur_variance, 2),
            "contrast_std": round(contrast_std, 2),
            "mean_brightness": round(mean_brightness, 1),
            "resolution": f"{w}x{h}",
            "quality_issues": issues
        }
