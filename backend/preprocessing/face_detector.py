import cv2
import numpy as np
from typing import Dict, List, Optional, Tuple, Any

class FaceDetector:
    """
    Extracts face regions of interest (ROI) and facial landmarks
    for localized facial forensic analysis.
    """
    def __init__(self):
        # Default OpenCV Haar Cascade Face Detector
        cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        self.face_cascade = cv2.CascadeClassifier(cascade_path)

    def detect_faces(self, image_np: np.ndarray) -> List[Dict[str, Any]]:
        """
        Detects bounding boxes of faces in image.
        Returns list of bounding boxes with coordinates and confidence.
        """
        if len(image_np.shape) == 3:
            gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
        else:
            gray = image_np

        faces = self.face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(48, 48)
        )

        results = []
        for i, (x, y, w, h) in enumerate(faces):
            # Add 15% margin around face for boundary artifacts
            pad_w = int(w * 0.15)
            pad_h = int(h * 0.15)
            x1 = max(0, x - pad_w)
            y1 = max(0, y - pad_h)
            x2 = min(image_np.shape[1], x + w + pad_w)
            y2 = min(image_np.shape[0], y + h + pad_h)

            face_crop = image_np[y1:y2, x1:x2]
            results.append({
                "face_id": i + 1,
                "bbox": {"x": int(x), "y": int(y), "width": int(w), "height": int(h)},
                "padded_bbox": {"x1": int(x1), "y1": int(y1), "x2": int(x2), "y2": int(y2)},
                "face_crop_shape": face_crop.shape
            })

        return results
