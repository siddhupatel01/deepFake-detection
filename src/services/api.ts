import { 
  DetectionResult, 
  LiveFrameResult, 
  ScanHistoryItem, 
  MediaCertificate, 
  DashboardStats, 
  HealthStatus 
} from "../types";

const BASE_URL = "/api";

export async function fetchHealth(): Promise<HealthStatus> {
  const res = await fetch(`${BASE_URL}/health`);
  if (!res.ok) {
    throw new Error(`Health check failed: ${res.statusText}`);
  }
  return res.json();
}

export async function validateImageFileApi(file: File): Promise<{
  isValid: boolean;
  format?: string;
  mimeType?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  sha256?: string;
  error?: string;
  errorCode?: string;
}> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/detection/validate`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => ({ isValid: false, error: res.statusText }));
  if (!res.ok) {
    return {
      isValid: false,
      error: data.error || data.detail || "Validation failed on backend.",
      errorCode: data.errorCode,
    };
  }
  return data;
}

export async function analyzeImageFile(file: File): Promise<DetectionResult> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/detection/image`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errorData.error || errorData.detail || "Image analysis failed");
  }

  return res.json();
}

export async function analyzeLiveFrame(base64Frame: string): Promise<LiveFrameResult> {
  const res = await fetch(`${BASE_URL}/detection/live-frame`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ frame_b64: base64Frame }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Frame analysis failed" }));
    throw new Error(err.error || "Frame analysis failed");
  }

  return res.json();
}

export async function issueMediaCertificate(scanId: string): Promise<{ status: string; certificate: MediaCertificate }> {
  const res = await fetch(`${BASE_URL}/auth/certificate/issue`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ scan_id: scanId }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Certificate issuance failed" }));
    throw new Error(err.error || "Certificate issuance failed");
  }

  return res.json();
}

export async function verifyCertificateToken(
  certificateId: string, 
  mediaSha256: string
): Promise<{ is_valid: boolean; message: string; certificate?: MediaCertificate }> {
  const res = await fetch(`${BASE_URL}/auth/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      certificate_id: certificateId,
      media_sha256: mediaSha256,
    }),
  });

  if (!res.ok) {
    throw new Error("Verification request failed");
  }

  return res.json();
}

export async function fetchScanHistory(verdict?: string): Promise<{ total: number; items: ScanHistoryItem[] }> {
  const url = verdict && verdict !== "ALL" 
    ? `${BASE_URL}/history?verdict=${verdict}`
    : `${BASE_URL}/history`;
  
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to load scan history");
  }
  return res.json();
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await fetch(`${BASE_URL}/history/stats`);
  if (!res.ok) {
    throw new Error("Failed to load dashboard metrics");
  }
  return res.json();
}

export async function deleteHistoryItem(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/history/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error("Failed to delete record");
  }
}

export async function fetchModelsInfo(): Promise<any> {
  const res = await fetch(`${BASE_URL}/models/info`);
  if (!res.ok) {
    throw new Error("Failed to load model specifications");
  }
  return res.json();
}

export async function fetchNeuralModelStatus(): Promise<any> {
  const res = await fetch(`${BASE_URL}/models/status`);
  if (!res.ok) {
    throw new Error("Failed to load neural model status");
  }
  return res.json();
}
