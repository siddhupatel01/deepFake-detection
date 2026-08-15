# Deepfake Detection Neural Model Checkpoints Directory

Place your pre-trained deepfake detection model checkpoints (such as ONNX formatted weights) in this directory or point the `DEEPFAKE_MODEL_PATH` environment variable to your model file.

## Supported Deepfake Architectures

The inference engine dynamically loads and executes models trained on benchmark datasets (such as FaceForensics++, Celeb-DF, DFDC, WildDeepfake) using the following architectures:

1. **Xception / EfficientNet-B4 / EfficientNetV2**:
   - Standard Deepfake detection benchmark backbones.
   - Input shape: `[1, 3, 299, 299]` (Xception) or `[1, 3, 224, 224]` / `[1, 3, 380, 380]` (EfficientNet).
   - Normalization: ImageNet standard (`mean=[0.485, 0.456, 0.406]`, `std=[0.229, 0.224, 0.225]`) or `[-1, 1]`.

2. **ConvNeXt / Vision Transformer (ViT-B/16) / Swin Transformer**:
   - Modern patch-based and hierarchical vision transformer deepfake classifiers.
   - Input shape: `[1, 3, 224, 224]` or `[1, 3, 384, 384]`.

## Default Model Location

- Default path: `models/deepfake_model.onnx`
- Custom path via `.env`: `DEEPFAKE_MODEL_PATH="/path/to/your/checkpoint.onnx"`
- Model Version via `.env`: `DEEPFAKE_MODEL_VERSION="v2.1.0-efficientnet-b4"`
- Execution Provider via `.env`: `DEEPFAKE_MODEL_DEVICE="cuda"` or `"cpu"` (defaults to auto-detection with fallback to CPU)

## Exporting PyTorch Checkpoints to ONNX

If you have a PyTorch `.pth` or `.pt` checkpoint, convert it to ONNX using:

```python
import torch
import torchvision.models as models

# Example: Exporting a trained PyTorch model to ONNX
model = load_your_deepfake_classifier() # e.g., Xception / EfficientNet
model.eval()

dummy_input = torch.randn(1, 3, 299, 299) # or 224x224
torch.onnx.export(
    model,
    dummy_input,
    "models/deepfake_model.onnx",
    export_params=True,
    opset_version=14,
    do_constant_folding=True,
    input_names=['input'],
    output_names=['output'],
    dynamic_axes={'input': {0: 'batch_size'}, 'output': {0: 'batch_size'}}
)
```

## Model Output Requirements

The model output tensor should produce binary classification logits or probabilities:
- 2-Class Logits/Softmax: `[P(Real), P(Fake)]` or `[P(Fake), P(Real)]`
- 1-Class Sigmoid Probability: `[P(Fake)]` (values between 0.0 and 1.0)
