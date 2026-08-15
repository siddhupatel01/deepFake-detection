# Smart Real-Time Deepfake Detection and Digital Media Authentication System
## Academic Final-Year Project Backend (FastAPI + PyTorch)

This directory contains the Python FastAPI backend architecture for the Deepfake Detection & Digital Media Authentication System.

---

### System Architecture Pipeline

```
  ┌──────────────┐
  │ Target Media │
  └──────┬───────┘
         │
         ▼
┌────────────────────────┐
│ Preprocessing Gateway  │
│  - Face ROI Detection  │
│  - Sharpness/Laplacian │
│  - Resolution & Quality│
└────────┬───────────────┘
         │
         ├─── Quality < Threshold ──────► [ UNCERTAIN VERDICT ]
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ Multi-Stream Forensic Feature Extraction                    │
│ 1. Error Level Analysis (ELA - Compression Inconsistency)   │
│ 2. 2D-FFT / DCT Spectral Artifact Analyzer (GAN Spikes)    │
│ 3. High-Pass Noise Residual Variance & Skin Smoothness     │
│ 4. Cryptographic EXIF / Software Tag Analyzer (SHA-256)    │
│ 5. Neural Backbone Inference (ResNet-50 / EfficientNet)     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ Decision Fusion Engine (Bayesian Calibration & Gatekeeper)  │
│ - Verdict Triplet: REAL | DEEPFAKE | UNCERTAIN              │
│ - Safety verification band: [40% - 60%] Anomaly Index       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ Digital Media Authentication & Cryptographic Certificate    │
│ - SHA-256 Media Fingerprint                                 │
│ - Tamper-Evident Digital Signature                          │
│ - Public Ledger / Verification API                          │
└─────────────────────────────────────────────────────────────┘
```

---

### Directory Structure

```
backend/
├── config.py                 # Pydantic environment settings & thresholds
├── database.py               # SQLAlchemy async models (SQLite / PostgreSQL)
├── main.py                   # FastAPI application entry point
├── requirements.txt          # Python dependencies
├── routers/
│   ├── health.py             # Health check & subsystem telemetry
│   ├── detection.py          # /api/detection/image & /api/detection/live-frame
│   ├── auth_media.py         # Digital media certificates & SHA-256 verification
│   ├── history.py            # Audit log queries & dashboard stats
│   └── models_info.py        # Model architecture & benchmark registries
├── preprocessing/
│   ├── face_detector.py      # Facial ROI isolation & landmark padding
│   ├── quality_checker.py    # Laplacian variance, contrast & blur detection
│   └── normalizer.py         # 224x224 RGB normalization & ImageNet scaling
├── forensics/
│   ├── ela_analyzer.py       # Error Level Analysis (90% resave diff)
│   ├── frequency_analyzer.py # 2D-FFT magnitude spectrum & azimuthal variance
│   ├── noise_analyzer.py     # Local noise variance & high-pass filtering
│   └── metadata_analyzer.py  # EXIF parsing & SHA-256 fingerprinting
├── ml/
│   ├── base.py               # Abstract BaseDeepfakeDetector contract
│   ├── inference_service.py  # Neural model orchestrator
│   └── fusion_engine.py      # Multi-modal decision fusion (REAL/DEEPFAKE/UNCERTAIN)
└── tests/
    ├── test_api.py           # Endpoint integration tests
    └── test_forensics.py     # Forensic metric & fusion unit tests
```

---

### Setup Instructions

1. **Install Dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

2. **Run Backend Server**:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
   ```

3. **Run Test Suite**:
   ```bash
   pytest backend/tests
   ```

4. **Interactive API Documentation**:
   - Swagger UI: `http://localhost:8000/docs`
   - ReDoc: `http://localhost:8000/redoc`
