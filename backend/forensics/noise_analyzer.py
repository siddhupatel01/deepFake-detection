import cv2
import numpy as np
import io
import base64
from typing import Dict, Any

class NoiseAnalyzer:
    """
    High-Pass Filter Noise Residual & Local Variance Inconsistency Analysis.
    Authentic camera sensors produce uniform Poisson-Gaussian noise fields.
    Synthetic AI generators and face-swap splices introduce non-uniform noise
    residuals and unnatural smooth facial skin areas with zero sensor grain.
    """
    def analyze(self, image_np: np.ndarray) -> Dict[str, Any]:
        if len(image_np.shape) == 3:
            gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
        else:
            gray = image_np

        # Extract high frequency noise residual via median filter subtraction
        denoised = cv2.medianBlur(gray, 3)
        noise_residual = cv2.absdiff(gray, denoised)
        
        # Calculate local noise variance across 16x16 pixel patches
        h, w = gray.shape
        patch_size = 16
        patch_variances = []
        
        for y in range(0, h - patch_size, patch_size):
            for x in range(0, w - patch_size, patch_size):
                patch = noise_residual[y:y+patch_size, x:x+patch_size]
                patch_variances.append(float(np.var(patch)))
                
        mean_noise_var = float(np.mean(patch_variances)) if patch_variances else 0.0
        var_of_variances = float(np.var(patch_variances)) if patch_variances else 0.0
        
        # Unnatural smoothness check: AI generators often produce ultra-smooth skin with near-zero noise
        # Face splice check: high variance of noise variances across patches indicates composite splicing
        smoothness_indicator = max(0.0, (1.5 - mean_noise_var) * 40.0) if mean_noise_var < 1.5 else 0.0
        splice_indicator = min(50.0, (var_of_variances / 12.0) * 50.0)
        
        noise_anomaly_score = min(100.0, smoothness_indicator + splice_indicator)
        
        # Visual noise residual map
        norm_noise = cv2.normalize(noise_residual, None, 0, 255, cv2.NORM_MINMAX)
        color_noise = cv2.applyColorMap(norm_noise.astype(np.uint8), cv2.COLORMAP_INFERNO)
        
        _, buffer = cv2.imencode('.jpg', color_noise)
        noise_b64 = "data:image/jpeg;base64," + base64.b64encode(buffer).decode('utf-8')
        
        return {
            "noise_inconsistency_score": round(noise_anomaly_score, 2),
            "mean_noise_variance": round(mean_noise_var, 3),
            "variance_of_noise_variance": round(var_of_variances, 3),
            "has_synthetic_smoothness": mean_noise_var < 1.0,
            "has_splice_inconsistency": var_of_variances > 8.0,
            "noise_map_visualization_b64": noise_b64
        }
