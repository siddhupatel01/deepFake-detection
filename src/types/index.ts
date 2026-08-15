export type VerdictType = "REAL" | "DEEPFAKE" | "UNCERTAIN";

export interface QualityDetailMetrics {
  resolution: {
    width: number;
    height: number;
    megapixels: number;
    score: number;
    is_sufficient: boolean;
  };
  blur: {
    sharpness_variance: number;
    score: number;
    is_blurry: boolean;
  };
  brightness: {
    mean_brightness: number;
    exposure_status: "optimal" | "underexposed" | "overexposed";
    score: number;
  };
  contrast: {
    contrast_std: number;
    score: number;
    is_flat: boolean;
  };
  noise: {
    noise_variance: number;
    score: number;
    has_excessive_noise: boolean;
  };
  compression: {
    blockiness_metric: number;
    compression_ratio: number;
    score: number;
    is_heavily_compressed: boolean;
  };
  usable_face_size: {
    faces_found: number;
    face_width: number;
    face_height: number;
    face_pixel_area: number;
    face_coverage_pct: number;
    score: number;
    is_sufficient: boolean;
  };
}

export interface QualityMetrics {
  quality_score: number;
  is_sufficient_for_verdict: boolean;
  sharpness_variance: number;
  contrast_std: number;
  mean_brightness: number;
  resolution: string;
  quality_issues: string[];
  quality_warnings: string[];
  details?: QualityDetailMetrics;
}

export interface ELAMetrics {
  ela_anomaly_score: number;
  mean_compression_error: number;
  error_variance: number;
  spatial_inconsistency: number;
  has_localized_splice_anomaly: boolean;
  ela_visualization_b64?: string;
}

export interface FrequencyMetrics {
  frequency_anomaly_score: number;
  high_freq_energy: number;
  mid_freq_energy: number;
  spectral_decay_ratio: number;
  azimuthal_variance: number;
  has_gan_checkerboard_artifacts: boolean;
  spectrum_visualization_b64?: string;
}

export interface NoiseMetrics {
  noise_inconsistency_score: number;
  mean_noise_variance: number;
  variance_of_noise_variance: number;
  has_synthetic_smoothness: boolean;
  has_splice_inconsistency: boolean;
  noise_map_visualization_b64?: string;
}

export interface MetadataMetrics {
  sha256_hash: string;
  has_exif: boolean;
  has_camera_metadata: boolean;
  software_signature: string | null;
  tamper_flag: boolean;
  exif_summary: Record<string, string>;
  container_notes: string[];
}

export interface DeepfakeModelInfo {
  model: string;
  architecture: string;
  version: string;
  device: string;
  status: "Ready" | "Not Configured" | "Waiting for model checkpoint";
  model_available: boolean;
  expected_location: string;
  supported_architectures: string[];
  instructions?: string;
  model_path?: string;
  input_shape?: number[];
}

export interface MLModelMetrics {
  is_configured: boolean;
  model_available?: boolean;
  status: "Ready" | "Not Configured" | "Waiting for model checkpoint" | "ACTIVE" | "MODEL_NOT_CONFIGURED";
  model_name: string;
  model_version: string;
  architecture: string;
  device: string;
  classification?: "REAL" | "DEEPFAKE" | "UNCERTAIN";
  reason?: string;
  real_probability?: number;
  fake_probability?: number;
  deepfake_probability?: number;
  inference_time_ms?: number;
  faces_analyzed: number;
  face_scores?: Array<{
    faceId: number;
    realProbability: number;
    fakeProbability: number;
    inferenceTimeMs: number;
  }>;
  raw_logits?: number[];
  model_info?: DeepfakeModelInfo;
  unconfigured_info?: {
    expected_location: string;
    model_path_env: string;
    model_version_env: string;
    supported_architectures: string[];
    documentation_path: string;
  };
}

export interface DetectedFaceItem {
  id: number;
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  confidence: number;
  face_crop_base64: string;
  relative_box: {
    x_min_pct: number;
    y_min_pct: number;
    width_pct: number;
    height_pct: number;
  };
  face_metrics: {
    width_px: number;
    height_px: number;
    aspect_ratio: number;
    area_px: number;
    coverage_pct: number;
  };
}

export interface FaceDetectionInfo {
  faces_count: number;
  faces: DetectedFaceItem[];
  has_face: boolean;
  status: "NO_FACES" | "ONE_FACE" | "MULTIPLE_FACES";
  message: string;
  is_suitable_for_deepfake_analysis: boolean;
}

export interface ForensicPayload {
  quality: QualityMetrics;
  face_detection?: FaceDetectionInfo;
  ela: ELAMetrics;
  frequency: FrequencyMetrics;
  noise: NoiseMetrics;
  metadata: MetadataMetrics;
  ml_model: MLModelMetrics;
}

export interface DetectionResult {
  scan_id: string;
  filename: string;
  file_size_bytes?: number;
  sha256_hash?: string;
  verdict: VerdictType;
  confidence_score: number;
  quality_score: number;
  quality_warnings?: string[];
  quality_metrics?: QualityDetailMetrics;
  is_uncertain: boolean;
  primary_cause: string;
  reasoning: string;
  processing_time_ms: number;
  faces_detected: number;
  face_detection?: FaceDetectionInfo;
  face_bounding_boxes?: Array<{ x: number; y: number; width: number; height: number; confidence?: number; id?: number }>;
  face_crops?: string[];
  forensics: ForensicPayload;
}

export interface LiveFrameResult {
  timestamp: number;
  verdict: VerdictType;
  confidence_score: number;
  quality_score: number;
  is_uncertain: boolean;
  processing_time_ms: number;
  frequency_anomaly: number;
  noise_anomaly: number;
  ela_anomaly: number;
  reasoning?: string;
}

export interface ScanHistoryItem {
  id: string;
  filename: string;
  file_size_bytes: number;
  sha256_hash: string;
  verdict: VerdictType;
  confidence_score: number;
  quality_score: number;
  ela_anomaly_score: number;
  frequency_anomaly_score: number;
  noise_inconsistency_score: number;
  metadata_tamper_flag: boolean;
  decision_reasoning: string;
  primary_cause?: string;
  processing_time_ms: number;
  source: string;
  created_at: string;
  forensics?: ForensicPayload;
}

export interface MediaCertificate {
  certificate_id: string;
  scan_id: string;
  media_sha256: string;
  filename: string;
  verdict: VerdictType;
  confidence_score: number;
  digital_signature: string;
  issued_at: string;
  issuer: string;
  verification_url: string;
}

export interface DashboardStats {
  total_scans: number;
  deepfakes_detected: number;
  real_media_verified: number;
  uncertain_cases: number;
  deepfake_ratio: number;
  avg_processing_time_ms: number;
  avg_quality_score: number;
}

export interface HealthStatus {
  status: string;
  service: string;
  version: string;
  timestamp: string;
  subsystems: Record<string, string>;
  system_info?: Record<string, string>;
}

export interface NeuralModelStatus {
  isConfigured: boolean;
  modelPath: string;
  resolvedPath: string;
  modelVersion: string;
  architecture: string;
  device: string;
  deviceActive: "cpu" | "cuda" | "tensorrt";
  cudaAvailable: boolean;
  inputShape: number[];
  errorMessage?: string;
  instructions: {
    expectedLocation: string;
    envVarModelPath: string;
    envVarModelVersion: string;
    envVarDevice: string;
    supportedArchitectures: string[];
  };
}

export type ActiveTab = 
  | "home"
  | "detection"
  | "live"
  | "auth"
  | "history"
  | "dashboard"
  | "model_info"
  | "about";
