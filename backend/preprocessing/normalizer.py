import cv2
import numpy as np
from typing import Tuple

class ImageNormalizer:
    """
    Standardizes input images to uniform dimensions and color spaces
    for downstream convolutional and transformer inference backbones.
    """
    def __init__(self, target_size: Tuple[int, int] = (224, 224)):
        self.target_size = target_size
        self.imagenet_mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
        self.imagenet_std = np.array([0.229, 0.224, 0.225], dtype=np.float32)

    def normalize(self, image_np: np.ndarray) -> np.ndarray:
        """
        Resizes to target dimensions and scales pixel values to [0, 1] standard ImageNet format.
        """
        # Ensure 3 channels
        if len(image_np.shape) == 2:
            image_np = cv2.cvtColor(image_np, cv2.COLOR_GRAY2RGB)
        elif image_np.shape[2] == 4:
            image_np = cv2.cvtColor(image_np, cv2.COLOR_RGBA2RGB)

        resized = cv2.resize(image_np, self.target_size, interpolation=cv2.INTER_AREA)
        scaled = resized.astype(np.float32) / 255.0
        normalized = (scaled - self.imagenet_mean) / self.imagenet_std
        return normalized
