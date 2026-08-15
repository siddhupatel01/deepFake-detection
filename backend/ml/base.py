from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import numpy as np

class BaseDeepfakeDetector(ABC):
    """
    Abstract Base Class for Deepfake Detection ML Models.
    Ensures modularity: PyTorch ResNet, EfficientNet, ViT, or XceptionNet
    models can be plugged in seamlessly without changing API or forensic pipelines.
    """
    @abstractmethod
    def load_model(self, weights_path: Optional[str] = None) -> bool:
        """Loads neural network weights onto target compute device (CPU/CUDA/MPS)."""
        pass

    @abstractmethod
    def predict(self, face_crops: np.ndarray, full_image: np.ndarray) -> Dict[str, Any]:
        """
        Executes forward inference pass.
        Returns:
            - deepfake_probability: float between 0.0 and 1.0
            - feature_embeddings: Optional numpy array
            - model_name: str
            - inference_time_ms: float
        """
        pass
