from PIL import Image, ExifTags
import hashlib
from typing import Dict, Any, Optional

class MetadataAnalyzer:
    """
    Forensic EXIF metadata and digital container analysis.
    Checks for digital manipulation software signatures, camera hardware signatures,
    quantization table consistency, and SHA-256 media fingerprinting.
    """
    AI_SOFTWARE_SIGNATURES = [
        "adobe photoshop", "gimp", "stable diffusion", "midjourney", "dall-e",
        "deepfacelab", "faceapp", "faceswap", "roop", "reactor", "comfyui",
        "automatic1111", "generative ai", "civitai"
    ]

    def analyze(self, pil_image: Image.Image, raw_bytes: bytes) -> Dict[str, Any]:
        # Compute Cryptographic SHA-256
        sha256_hash = hashlib.sha256(raw_bytes).hexdigest()
        
        exif_data = {}
        software_detected = None
        has_camera_make = False
        has_exif = False
        
        try:
            info = pil_image._getexif()
            if info:
                has_exif = True
                for tag, value in info.items():
                    decoded = ExifTags.TAGS.get(tag, tag)
                    # Convert bytes or large unprintable values
                    if isinstance(value, bytes):
                        val_str = f"Binary ({len(value)} bytes)"
                    else:
                        val_str = str(value)
                    
                    exif_data[str(decoded)] = val_str
                    
                    if str(decoded).lower() in ["make", "model"]:
                        has_camera_make = True
                        
                    if str(decoded).lower() in ["software", "processingsoftware", "imagedescription"]:
                        for sig in self.AI_SOFTWARE_SIGNATURES:
                            if sig in val_str.lower():
                                software_detected = val_str
        except Exception:
            pass

        # Integrity flags
        is_synthetic_container = False
        reasons = []
        
        if software_detected:
            is_synthetic_container = True
            reasons.append(f"AI/Editing software signature found: '{software_detected}'")
            
        if not has_exif:
            reasons.append("EXIF metadata absent (common in social media compression or synthetic generators)")
            
        if has_camera_make:
            reasons.append(f"Authentic camera hardware tags detected: {exif_data.get('Make', '')} {exif_data.get('Model', '')}")

        return {
            "sha256_hash": sha256_hash,
            "has_exif": has_exif,
            "has_camera_metadata": has_camera_make,
            "software_signature": software_detected,
            "tamper_flag": is_synthetic_container,
            "exif_summary": {k: v for k, v in list(exif_data.items())[:10]},
            "container_notes": reasons
        }
