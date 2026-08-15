from PIL import Image, ImageChops, ImageEnhance
import numpy as np
import io
import base64
from typing import Dict, Any, Tuple

class ELAAnalyzer:
    """
    Error Level Analysis (ELA) identifies differences in JPEG compression levels
    across different regions of an image. Spliced or AI-inserted face patches
    exhibit distinct compression error characteristics compared to unaltered backgrounds.
    """
    def __init__(self, quality: int = 90, scale: float = 15.0):
        self.quality = quality
        self.scale = scale

    def analyze(self, pil_image: Image.Image) -> Dict[str, Any]:
        """
        Computes ELA difference matrix, anomaly score, and base64 heatmap representation.
        """
        # Convert to RGB
        orig = pil_image.convert('RGB')
        
        # Resave image at standard quality
        buffer = io.BytesIO()
        orig.save(buffer, format='JPEG', quality=self.quality)
        buffer.seek(0)
        resaved = Image.open(buffer)
        
        # Compute absolute pixel difference
        diff = ImageChops.difference(orig, resaved)
        
        # Calculate statistical properties
        diff_np = np.array(diff).astype(np.float32)
        mean_diff = float(np.mean(diff_np))
        max_diff = float(np.max(diff_np))
        std_diff = float(np.std(diff_np))
        
        # Calculate local variation across grid tiles (8x8 blocks)
        # Deepfakes often have localized unnatural low or high variance pockets
        h, w = diff_np.shape[:2]
        tile_size = 32
        tile_stds = []
        for y in range(0, h - tile_size, tile_size):
            for x in range(0, w - tile_size, tile_size):
                tile = diff_np[y:y+tile_size, x:x+tile_size]
                tile_stds.append(np.std(tile))
        
        spatial_inconsistency = float(np.std(tile_stds)) if tile_stds else 0.0
        
        # ELA Anomaly Score normalized to 0-100
        # High spatial inconsistency in compression errors indicates localized manipulation
        anomaly_score = min(100.0, (spatial_inconsistency / 8.0) * 60.0 + (std_diff / 12.0) * 40.0)
        
        # Enhance difference for human visualization
        extrema = diff.getextrema()
        max_val = max([ex[1] for ex in extrema]) or 1
        scale_factor = 255.0 / max_val if max_val < 255 else self.scale
        enhanced = ImageEnhance.Brightness(diff).enhance(scale_factor)
        
        # Convert enhanced ELA image to base64
        out_buf = io.BytesIO()
        enhanced.save(out_buf, format="JPEG")
        ela_base64 = "data:image/jpeg;base64," + base64.b64encode(out_buf.getvalue()).decode('utf-8')
        
        return {
            "ela_anomaly_score": round(anomaly_score, 2),
            "mean_compression_error": round(mean_diff, 2),
            "error_variance": round(std_diff, 2),
            "spatial_inconsistency": round(spatial_inconsistency, 2),
            "has_localized_splice_anomaly": anomaly_score > 60.0,
            "ela_visualization_b64": ela_base64
        }
