import React, { useState, useRef, useCallback } from "react";
import { 
  Upload, 
  Scan, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Layers, 
  Activity, 
  ShieldAlert, 
  FileText, 
  Download, 
  Award, 
  Image as ImageIcon,
  RotateCcw,
  Sparkles,
  Zap,
  Info,
  Check,
  X,
  RefreshCw,
  FileCheck,
  AlertCircle,
  Gauge,
  Users,
  UserCheck,
  Eye,
  EyeOff,
  Cpu
} from "lucide-react";
import { DetectionResult, VerdictType } from "../types";
import { analyzeImageFile, issueMediaCertificate, validateImageFileApi } from "../services/api";
import { validateImageFile, ImageValidationSuccess, formatBytes } from "../utils/imageValidator";
import { QualityAssessmentCard } from "../components/QualityAssessmentCard";
import { FaceDetectionCard } from "../components/FaceDetectionCard";
import { DeepfakeModelCard } from "../components/DeepfakeModelCard";

interface ImageDetectionPageProps {
  onCertificateCreated?: () => void;
}

export const ImageDetectionPage: React.FC<ImageDetectionPageProps> = ({ onCertificateCreated }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationSuccess, setValidationSuccess] = useState<ImageValidationSuccess | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<string>("");
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [activeForensicTab, setActiveForensicTab] = useState<"neural" | "quality" | "faces" | "ela" | "spectrum" | "noise" | "metadata" | "reasoning">("faces");
  const [showBoundingBoxes, setShowBoundingBoxes] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [issuedCertId, setIssuedCertId] = useState<string | null>(null);
  const [isIssuingCert, setIsIssuingCert] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clear current image and state
  const handleClearImage = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setValidationSuccess(null);
    setValidationError(null);
    setResult(null);
    setErrorMsg(null);
    setIssuedCertId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [previewUrl]);

  // Comprehensive Ingest & Validation Pipeline
  const processAndValidateFile = async (file: File) => {
    // Reset previous outputs
    setValidationError(null);
    setErrorMsg(null);
    setResult(null);
    setIssuedCertId(null);
    setIsValidating(true);

    try {
      // 1. Client-Side Deep Validation (Magic Bytes, Dimensions, Corruption, Size, Empty File)
      const clientVal = await validateImageFile(file);

      if (!clientVal.isValid) {
        setValidationError((clientVal as any).error || "Invalid image file.");
        setSelectedFile(null);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setValidationSuccess(null);
        setIsValidating(false);
        return;
      }

      // 2. Pre-flight Server-Side Validation Verification
      const serverVal = await validateImageFileApi(file);
      if (!serverVal.isValid) {
        setValidationError(serverVal.error ?? "Server rejected image validation.");
        setSelectedFile(null);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setValidationSuccess(null);
        setIsValidating(false);
        return;
      }

      // 3. Validation passed on both frontend and backend
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      const newUrl = URL.createObjectURL(file);
      setSelectedFile(file);
      setPreviewUrl(newUrl);
      setValidationSuccess(clientVal);
      setValidationError(null);
    } catch (err: any) {
      setValidationError(err.message || "An unexpected error occurred during image validation.");
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setValidationSuccess(null);
    } finally {
      setIsValidating(false);
    }
  };

  // Quick Test Sample Images (Generates real in-memory image files for testing)
  const loadSampleImage = (
    type: "one-face" | "multi-face" | "no-face" | "small-face" | "blurry" | "compressed" | "deepfake"
  ) => {
    handleClearImage();

    let sampleFilename = "authentic_portrait_single_face.png";
    let mimeType: "image/png" | "image/jpeg" = "image/png";
    let quality = 0.95;

    let width = 640;
    let height = 640;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (type === "one-face") {
      sampleFilename = "authentic_portrait_single_face.png";
      // Render crisp single portrait
      const grad = ctx.createLinearGradient(0, 0, 640, 640);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#1e293b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 640);

      // High-contrast face silhouette & sharp natural lighting
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath();
      ctx.ellipse(320, 310, 130, 160, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sharp hair
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(320, 240, 140, Math.PI, Math.PI * 2);
      ctx.fill();

      // Sharp eyes
      ctx.fillStyle = "#020617";
      ctx.beginPath();
      ctx.arc(275, 290, 14, 0, Math.PI * 2);
      ctx.arc(365, 290, 14, 0, Math.PI * 2);
      ctx.fill();

      // Catchlights in eyes
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(278, 287, 4, 0, Math.PI * 2);
      ctx.arc(368, 287, 4, 0, Math.PI * 2);
      ctx.fill();

      // Natural mouth
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#c2410c";
      ctx.beginPath();
      ctx.arc(320, 370, 40, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();

      // Natural sensor noise
      const imgData = ctx.getImageData(0, 0, 640, 640);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * 8;
        data[i] = Math.min(255, Math.max(0, data[i] + noise));
        data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
        data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
      }
      ctx.putImageData(imgData, 0, 0);

      // Label
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("ONE FACE PORTRAIT (AUTHENTIC)", 30, 45);

    } else if (type === "multi-face") {
      sampleFilename = "multiple_faces_group_photo_3_faces.png";
      canvas.width = 720;
      canvas.height = 480;
      
      // Studio background
      const grad = ctx.createLinearGradient(0, 0, 720, 480);
      grad.addColorStop(0, "#1e1b4b");
      grad.addColorStop(1, "#0f172a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 480);

      // Face 1: Left Subject
      ctx.fillStyle = "#ffedd5";
      ctx.beginPath();
      ctx.ellipse(180, 240, 70, 90, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(155, 230, 8, 0, Math.PI * 2);
      ctx.arc(205, 230, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ea580c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(180, 280, 24, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();

      // Face 2: Center Subject
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath();
      ctx.ellipse(360, 220, 80, 105, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(330, 210, 10, 0, Math.PI * 2);
      ctx.arc(390, 210, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c2410c";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(360, 270, 30, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();

      // Face 3: Right Subject
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.ellipse(540, 250, 65, 85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(515, 240, 8, 0, Math.PI * 2);
      ctx.arc(565, 240, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(540, 290, 22, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();

      // Label
      ctx.fillStyle = "#a5b4fc";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("MULTIPLE FACES (3 DETECTED)", 30, 45);

    } else if (type === "no-face") {
      sampleFilename = "scenic_mountain_lake_landscape_noface.png";
      // Pure landscape scenery with NO human faces
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 360);
      skyGrad.addColorStop(0, "#0284c7");
      skyGrad.addColorStop(1, "#7dd3fc");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, 640, 640);

      // Sun
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(520, 100, 45, 0, Math.PI * 2);
      ctx.fill();

      // Mountain Peaks
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.moveTo(0, 380);
      ctx.lineTo(160, 180);
      ctx.lineTo(320, 380);
      ctx.fill();

      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(240, 380);
      ctx.lineTo(440, 140);
      ctx.lineTo(640, 380);
      ctx.fill();

      // Mountain Snow Caps
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(440, 140);
      ctx.lineTo(400, 190);
      ctx.lineTo(480, 190);
      ctx.fill();

      // Lake & Forest Foreground
      const lakeGrad = ctx.createLinearGradient(0, 380, 0, 640);
      lakeGrad.addColorStop(0, "#0369a1");
      lakeGrad.addColorStop(1, "#082f49");
      ctx.fillStyle = lakeGrad;
      ctx.fillRect(0, 380, 640, 260);

      // Label
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("LANDSCAPE SCENERY (0 FACES -> UNCERTAIN STATUS)", 30, 45);

    } else if (type === "small-face") {
      sampleFilename = "wide_scene_small_36px_face.png";
      // Large scene with a small face (36px wide)
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, 640, 640);

      // Background buildings
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(50, 150, 140, 400);
      ctx.fillRect(450, 120, 150, 430);

      // Small face subject in center
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath();
      ctx.ellipse(320, 320, 18, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#020617";
      ctx.beginPath();
      ctx.arc(313, 316, 2, 0, Math.PI * 2);
      ctx.arc(327, 316, 2, 0, Math.PI * 2);
      ctx.fill();

      // Small body
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(302, 342, 36, 60);

      // Label
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("SMALL FACE TEST (~36px ROI Face)", 30, 45);

    } else if (type === "blurry") {
      sampleFilename = "blurry_degraded_out_of_focus.png";
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 640, 640);

      const radial = ctx.createRadialGradient(320, 320, 20, 320, 320, 260);
      radial.addColorStop(0, "#94a3b8");
      radial.addColorStop(0.5, "#475569");
      radial.addColorStop(1, "#1e293b");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, 640, 640);

      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("HEAVILY BLURRED IMAGE (TEST)", 30, 45);

    } else if (type === "compressed") {
      sampleFilename = "heavily_compressed_jpeg_artifact.jpg";
      mimeType = "image/jpeg";
      quality = 0.02;

      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, 640, 640);

      for (let x = 0; x < 640; x += 16) {
        ctx.fillStyle = x % 32 === 0 ? "#ffffff" : "#27272a";
        ctx.fillRect(x, 100, 16, 200);
      }

      ctx.fillStyle = "#fed7aa";
      ctx.beginPath();
      ctx.ellipse(320, 420, 100, 120, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e11d48";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("HEAVILY COMPRESSED JPEG (TEST)", 30, 45);

    } else if (type === "deepfake") {
      sampleFilename = "deepfake_faceswap_stylegan3_synthetic.png";
      ctx.fillStyle = "#18181b";
      ctx.fillRect(0, 0, 640, 640);

      // Face boundary with splice artifact
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath();
      ctx.ellipse(320, 300, 140, 170, 0, 0, Math.PI * 2);
      ctx.fill();

      // Splice boundary overlay
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = "#f43f5e";
      ctx.stroke();
      ctx.setLineDash([]);

      // Face eyes
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(270, 280, 14, 0, Math.PI * 2);
      ctx.arc(370, 280, 14, 0, Math.PI * 2);
      ctx.fill();

      // Synthetic mouth
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(320, 360, 40, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();

      ctx.fillStyle = "#f43f5e";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("SYNTHETIC AI DEEPFAKE FACESWAP (TEST)", 30, 45);
    }

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], sampleFilename, { type: mimeType });
        processAndValidateFile(file);
      },
      mimeType,
      quality
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processAndValidateFile(file);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processAndValidateFile(file);
    }
  };

  const runAnalysis = async () => {
    if (!selectedFile || !validationSuccess) return;

    setIsAnalyzing(true);
    setErrorMsg(null);
    setResult(null);
    setIssuedCertId(null);

    // Multi-stage progress animation simulation
    setAnalysisStep("1/5: Ingesting verified file & cryptographic hashing...");
    setAnalysisProgress(15);
    await new Promise((r) => setTimeout(r, 200));

    setAnalysisStep("2/5: Preprocessing & Quality Gatekeeper check...");
    setAnalysisProgress(35);
    await new Promise((r) => setTimeout(r, 250));

    setAnalysisStep("3/5: Calculating Error Level Analysis (ELA) residual matrix...");
    setAnalysisProgress(55);
    await new Promise((r) => setTimeout(r, 250));

    setAnalysisStep("4/5: Computing 2D-FFT frequency spectrum & noise variance...");
    setAnalysisProgress(80);

    try {
      const res = await analyzeImageFile(selectedFile);
      setAnalysisStep("5/5: Multi-Modal Decision Fusion & Confidence Calibration...");
      setAnalysisProgress(100);
      await new Promise((r) => setTimeout(r, 200));
      setResult(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to analyze image.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleIssueCertificate = async () => {
    if (!result) return;
    setIsIssuingCert(true);
    try {
      const resp = await issueMediaCertificate(result.scan_id);
      setIssuedCertId(resp.certificate.certificate_id);
      if (onCertificateCreated) onCertificateCreated();
    } catch (err: any) {
      alert("Failed to issue certificate: " + err.message);
    } finally {
      setIsIssuingCert(false);
    }
  };

  const exportReportJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `forensic_report_${result.scan_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getVerdictTheme = (verdict: VerdictType) => {
    switch (verdict) {
      case "REAL":
        return {
          bg: "bg-emerald-50/80 border-emerald-200/90 text-emerald-950",
          badge: "bg-emerald-600 text-white",
          icon: CheckCircle2,
          textColor: "text-emerald-800",
        };
      case "DEEPFAKE":
        return {
          bg: "bg-rose-50/80 border-rose-200/90 text-rose-950",
          badge: "bg-rose-600 text-white",
          icon: AlertTriangle,
          textColor: "text-rose-800",
        };
      case "UNCERTAIN":
      default:
        return {
          bg: "bg-amber-50/80 border-amber-200/90 text-amber-950",
          badge: "bg-amber-600 text-white",
          icon: HelpCircle,
          textColor: "text-amber-800",
        };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-3">
            <Scan className="w-8 h-8 text-indigo-600" />
            <span>Image Forensic Detection</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload digital media to inspect compression error residual maps, 2D Fourier power spectra, and decision reasoning.
          </p>
        </div>

        {/* Quick Test Preset Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1">Quick Scenarios:</span>
          <button
            id="sample-one-face-btn"
            onClick={() => loadSampleImage("one-face")}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200 hover:border-emerald-300 text-xs font-medium text-slate-700 transition-colors shadow-xs cursor-pointer"
            title="Single sharp authentic human face"
          >
            ✓ 1 Face (Portrait)
          </button>
          <button
            id="sample-multi-face-btn"
            onClick={() => loadSampleImage("multi-face")}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 text-xs font-medium text-slate-700 transition-colors shadow-xs cursor-pointer"
            title="Group photo with 3 distinct human faces"
          >
            👥 3 Faces (Group)
          </button>
          <button
            id="sample-no-face-btn"
            onClick={() => loadSampleImage("no-face")}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-amber-50 hover:text-amber-700 border border-slate-200 hover:border-amber-300 text-xs font-medium text-slate-700 transition-colors shadow-xs cursor-pointer"
            title="Scenery landscape with 0 human faces -> triggers UNCERTAIN status"
          >
            🚫 0 Faces (Landscape)
          </button>
          <button
            id="sample-small-face-btn"
            onClick={() => loadSampleImage("small-face")}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-sky-50 hover:text-sky-700 border border-slate-200 hover:border-sky-300 text-xs font-medium text-slate-700 transition-colors shadow-xs cursor-pointer"
            title="Crowd scene with a small 36px face"
          >
            🔍 Small Face (36px)
          </button>
          <button
            id="sample-blurry-btn"
            onClick={() => loadSampleImage("blurry")}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-amber-50 hover:text-amber-700 border border-slate-200 hover:border-amber-300 text-xs font-medium text-slate-700 transition-colors shadow-xs cursor-pointer"
            title="Blurred image with low Laplacian variance"
          >
            ⚠ Blurry Image
          </button>
          <button
            id="sample-compressed-btn"
            onClick={() => loadSampleImage("compressed")}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-rose-50 hover:text-rose-700 border border-slate-200 hover:border-rose-300 text-xs font-medium text-slate-700 transition-colors shadow-xs cursor-pointer"
            title="Heavily compressed JPEG with 8x8 block artifacts"
          >
            ⚠ Compressed JPEG
          </button>
          <button
            id="sample-deepfake-btn"
            onClick={() => loadSampleImage("deepfake")}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-rose-50 hover:text-rose-700 border border-slate-200 hover:border-rose-300 text-xs font-medium text-slate-700 transition-colors shadow-xs cursor-pointer"
            title="Synthetically manipulated deepfake face"
          >
            AI Deepfake
          </button>
        </div>
      </div>

      {/* Main Grid: Upload & Preview on Left, Results on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload & Ingestion (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="hidden"
            id="image-file-input"
          />

          {/* Drag & Drop Zone */}
          <div
            id="image-dropzone"
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-xl p-5 text-center transition-all bg-white shadow-xs ${
              isDragging
                ? "border-indigo-600 bg-indigo-50/50 scale-[1.01]"
                : previewUrl && validationSuccess
                ? "border-emerald-300 bg-slate-50/40"
                : validationError
                ? "border-rose-300 bg-rose-50/20"
                : "border-slate-300 hover:border-indigo-400"
            }`}
          >
            {isValidating ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-800">Verifying Image Integrity...</p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">Checking magic bytes, dimensions, and container</p>
                </div>
              </div>
            ) : previewUrl && validationSuccess && selectedFile ? (
              <div className="space-y-4">
                {/* Image Preview Container */}
                <div className="relative rounded-lg overflow-hidden bg-slate-950 border border-slate-800 max-h-72 min-h-[220px] flex items-center justify-center group">
                  <img
                    src={previewUrl}
                    alt="Uploaded Media Preview"
                    className="max-h-72 w-auto object-contain rounded-md"
                  />

                  {/* Face Bounding Boxes SVG Overlay */}
                  {result && result.face_bounding_boxes && result.face_bounding_boxes.length > 0 && showBoundingBoxes && (
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      viewBox={`0 0 ${validationSuccess.width} ${validationSuccess.height}`}
                      preserveAspectRatio="xMidYMid meet"
                    >
                      {result.face_bounding_boxes.map((box, idx) => {
                        const id = box.id || idx + 1;
                        const conf = box.confidence ? Math.round(box.confidence * 100) : 92;
                        const strokeW = Math.max(2, Math.round(validationSuccess.width / 240));
                        const bracketLen = Math.min(24, Math.round(box.width / 4));
                        return (
                          <g key={id}>
                            {/* Semi-transparent highlight box */}
                            <rect
                              x={box.x}
                              y={box.y}
                              width={box.width}
                              height={box.height}
                              fill="rgba(99, 102, 241, 0.18)"
                              stroke="#6366f1"
                              strokeWidth={strokeW}
                              rx="4"
                            />
                            {/* Top-Left Corner Bracket */}
                            <path
                              d={`M ${box.x} ${box.y + bracketLen} L ${box.x} ${box.y} L ${box.x + bracketLen} ${box.y}`}
                              fill="none"
                              stroke="#a5b4fc"
                              strokeWidth={strokeW + 1}
                            />
                            {/* Top-Right Corner Bracket */}
                            <path
                              d={`M ${box.x + box.width - bracketLen} ${box.y} L ${box.x + box.width} ${box.y} L ${box.x + box.width} ${box.y + bracketLen}`}
                              fill="none"
                              stroke="#a5b4fc"
                              strokeWidth={strokeW + 1}
                            />
                            {/* Bottom-Left Corner Bracket */}
                            <path
                              d={`M ${box.x} ${box.y + box.height - bracketLen} L ${box.x} ${box.y + box.height} L ${box.x + bracketLen} ${box.y + box.height}`}
                              fill="none"
                              stroke="#a5b4fc"
                              strokeWidth={strokeW + 1}
                            />
                            {/* Bottom-Right Corner Bracket */}
                            <path
                              d={`M ${box.x + box.width - bracketLen} ${box.y + box.height} L ${box.x + box.width} ${box.y + box.height} L ${box.x + box.width} ${box.y + box.height - bracketLen}`}
                              fill="none"
                              stroke="#a5b4fc"
                              strokeWidth={strokeW + 1}
                            />
                            {/* Face ID & Confidence Pill Tag */}
                            <rect
                              x={box.x}
                              y={Math.max(0, box.y - 24)}
                              width={Math.min(130, Math.max(90, box.width))}
                              height="22"
                              fill="#4f46e5"
                              rx="4"
                            />
                            <text
                              x={box.x + 6}
                              y={Math.max(15, box.y - 8)}
                              fill="#ffffff"
                              fontSize="12"
                              fontWeight="bold"
                              fontFamily="monospace"
                            >
                              Face #{id} ({conf}%)
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  )}

                  {/* Dimension overlay badge */}
                  <div className="absolute top-2 right-2 px-2.5 py-1 rounded-md bg-slate-900/85 backdrop-blur-md border border-slate-700 text-[11px] font-mono text-slate-200 shadow-xs">
                    {validationSuccess.dimensionsFormatted} ({validationSuccess.aspectRatio})
                  </div>

                  {/* Format badge */}
                  <div className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-indigo-600/90 text-white font-mono text-[11px] font-bold shadow-xs">
                    {validationSuccess.format}
                  </div>
                </div>

                {/* Bounding Box Toggle Bar (if faces detected) */}
                {result && result.faces_detected > 0 && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-indigo-50/70 border border-indigo-100 text-xs">
                    <span className="font-semibold text-indigo-950 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{result.faces_detected} Face Bounding Boxes</span>
                    </span>
                    <button
                      id="toggle-bounding-boxes-btn"
                      onClick={() => setShowBoundingBoxes(!showBoundingBoxes)}
                      className="px-2 py-1 rounded bg-white hover:bg-indigo-100 text-indigo-700 font-mono text-[11px] font-semibold border border-indigo-200 shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      {showBoundingBoxes ? (
                        <>
                          <EyeOff className="w-3 h-3 text-indigo-600" />
                          <span>Hide Boxes</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3 text-indigo-600" />
                          <span>Show Boxes</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Validation Info Meta Card */}
                <div className="p-3.5 rounded-lg bg-emerald-50/80 border border-emerald-200/90 text-left space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-950 flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate max-w-[220px]">{selectedFile.name}</span>
                    </span>
                    <span className="font-mono text-emerald-800 font-medium">{validationSuccess.sizeFormatted}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-emerald-700 pt-1 border-t border-emerald-200/60">
                    <span>MIME: {validationSuccess.mimeType}</span>
                    <span className="flex items-center gap-1 text-emerald-800 font-semibold">
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Validated
                    </span>
                  </div>
                </div>

                {/* Action Controls: Replace Image & Remove Image */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    id="replace-image-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2 px-3 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Replace Image</span>
                  </button>
                  <button
                    id="remove-image-btn"
                    onClick={handleClearImage}
                    className="py-2 px-3 rounded-lg bg-white hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-semibold border border-slate-200 shadow-xs transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 text-rose-500" />
                    <span>Remove Image</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 py-8">
                <div className="w-14 h-14 rounded-xl bg-indigo-50 border border-indigo-200/60 text-indigo-600 flex items-center justify-center mx-auto transition-transform group-hover:scale-105">
                  <Upload className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    Drag and drop your image here, or{" "}
                    <button
                      type="button"
                      id="browse-files-inline-btn"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-indigo-600 hover:text-indigo-700 font-bold underline underline-offset-2 cursor-pointer inline-block"
                    >
                      Browse Files
                    </button>
                  </p>
                  <p className="text-xs text-slate-500">
                    Supported formats: <span className="font-semibold text-slate-700">JPG, JPEG, PNG, WEBP</span>
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">
                    Max size: 25MB • Min resolution: 32×32 px
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    id="browse-files-primary-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer inline-flex items-center space-x-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Browse Files</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Validation Error Banner */}
          {validationError && (
            <div
              id="validation-error-card"
              className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start justify-between space-x-3 shadow-xs animate-in fade-in duration-200"
            >
              <div className="flex items-start space-x-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-rose-950">Invalid Image File</p>
                  <p className="mt-1 text-rose-800 leading-relaxed">{validationError}</p>
                  <p className="mt-2 text-[11px] text-rose-700 font-mono">
                    Please upload an intact image file in JPG, PNG, or WEBP format.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setValidationError(null)}
                className="text-rose-500 hover:text-rose-700 p-1 rounded-md hover:bg-rose-100/50 cursor-pointer shrink-0"
                title="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Analyze Image Action Button */}
          <div>
            <button
              id="start-analysis-btn"
              disabled={!selectedFile || !validationSuccess || isAnalyzing || isValidating}
              onClick={runAnalysis}
              className={`w-full py-3.5 px-4 rounded-lg font-semibold text-sm flex items-center justify-center space-x-2 transition-all shadow-xs ${
                !selectedFile || !validationSuccess || isAnalyzing || isValidating
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer hover:shadow-md"
              }`}
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-slate-700 font-medium">Executing Forensic Pipeline...</span>
                </>
              ) : (
                <>
                  <Scan className="w-4 h-4 text-white" />
                  <span>Analyze Image</span>
                </>
              )}
            </button>
            {!selectedFile && !validationError && (
              <p className="text-[11px] text-center text-slate-400 mt-2">
                Upload and validate an image above to enable analysis.
              </p>
            )}
          </div>

          {/* Analysis Progress Stepper */}
          {isAnalyzing && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-indigo-600 font-medium">{analysisStep}</span>
                <span className="text-slate-500 font-medium">{analysisProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${analysisProgress}%` }}
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-3">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Analysis Failed</p>
                <p className="mt-0.5 text-rose-700">{errorMsg}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Detailed Results Section (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {!result && !isAnalyzing && (
            <div className="h-full min-h-[420px] rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col items-center justify-center p-8 text-center space-y-3 text-slate-500">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                <ImageIcon className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-800">Awaiting Validated Media Ingestion</h3>
              <p className="text-xs max-w-sm text-slate-500 leading-relaxed">
                Upload an image in JPG, PNG, or WEBP format on the left or select a quick test sample to run the multi-stream forensic pipeline.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Top Verdict Banner */}
              {(() => {
                const theme = getVerdictTheme(result.verdict);
                const Icon = theme.icon;
                return (
                  <div
                    id="forensic-verdict-banner"
                    className={`p-6 rounded-xl border ${theme.bg} shadow-xs relative overflow-hidden`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shrink-0 shadow-xs">
                          <Icon className={`w-7 h-7 ${theme.textColor}`} />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2.5">
                            <span className="text-xs font-mono font-semibold text-slate-600 uppercase">
                              Classification Verdict:
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-xs font-bold tracking-wide uppercase ${theme.badge}`}
                            >
                              {result.verdict}
                            </span>
                          </div>
                          <h2 className={`text-xl sm:text-2xl font-extrabold tracking-tight mt-1 ${theme.textColor}`}>
                            {result.verdict === "REAL" && "Authentic Digital Media"}
                            {result.verdict === "DEEPFAKE" && "Manipulated / Synthetic Media"}
                            {result.verdict === "UNCERTAIN" && "Uncertain / Insufficient Evidence"}
                          </h2>
                        </div>
                      </div>

                      {/* Score Metrics */}
                      <div className="flex flex-wrap items-center gap-4 sm:border-l sm:border-slate-200 sm:pl-6">
                        <div>
                          <p className="text-[11px] font-mono text-slate-500">Confidence</p>
                          <p className="text-2xl font-extrabold text-slate-900">
                            {result.confidence_score}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-mono text-slate-500">Quality Score</p>
                          <p
                            className={`text-2xl font-extrabold ${
                              result.quality_score >= 50 ? "text-emerald-700" : "text-amber-700"
                            }`}
                          >
                            {result.quality_score}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-mono text-slate-500">Faces Detected</p>
                          <p
                            className={`text-2xl font-extrabold font-mono ${
                              result.faces_detected > 0 ? "text-indigo-600" : "text-amber-600"
                            }`}
                          >
                            {result.faces_detected}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600">
                      <span>Scan ID: {result.scan_id}</span>
                      <span>Latency: {result.processing_time_ms.toFixed(1)} ms</span>
                      <span className="font-bold text-slate-800">
                        Faces detected: {result.faces_detected}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Forensic Breakdown Navigation Tabs */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="flex items-center border-b border-slate-200 overflow-x-auto scrollbar-none bg-slate-50 p-1.5 gap-1">
                  {[
                    { id: "neural", label: `Neural Model (${result.forensics.ml_model?.is_configured ? "Active" : "Status"})`, icon: Cpu },
                    { id: "faces", label: `Faces Detected (${result.faces_detected})`, icon: Users },
                    { id: "quality", label: "Quality Assessment", icon: Gauge },
                    { id: "ela", label: "Error Level (ELA)", icon: Layers },
                    { id: "spectrum", label: "2D-FFT Spectrum", icon: Activity },
                    { id: "noise", label: "Noise Variance", icon: ShieldAlert },
                    { id: "metadata", label: "EXIF & Container", icon: FileText },
                    { id: "reasoning", label: "Decision Diagnostic", icon: Info },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeForensicTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        id={`tab-btn-${tab.id}`}
                        onClick={() => setActiveForensicTab(tab.id as any)}
                        className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                          isActive
                            ? "bg-white text-indigo-700 font-semibold shadow-xs border border-slate-200/80"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-6">
                  {/* Tab 0: Neural Deepfake Model Card */}
                  {activeForensicTab === "neural" && result.forensics.ml_model && (
                    <DeepfakeModelCard mlModel={result.forensics.ml_model} />
                  )}

                  {/* Tab 1: Face Detection Module */}
                  {activeForensicTab === "faces" && (
                    <FaceDetectionCard
                      faceDetection={result.face_detection}
                      facesDetectedCount={result.faces_detected}
                      faceBoundingBoxes={result.face_bounding_boxes}
                      faceCrops={result.face_crops}
                      isUncertain={result.is_uncertain}
                    />
                  )}

                  {/* Tab 1: Quality Assessment */}
                  {activeForensicTab === "quality" && (
                    <QualityAssessmentCard
                      quality={result.forensics.quality}
                      isUncertain={result.is_uncertain}
                    />
                  )}

                  {/* Tab 1: ELA */}
                  {activeForensicTab === "ela" && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row gap-6">
                        {result.forensics.ela.ela_visualization_b64 && (
                          <div className="w-full sm:w-1/2 rounded-lg overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
                            <img
                              src={result.forensics.ela.ela_visualization_b64}
                              alt="ELA Map"
                              className="w-full h-auto object-cover"
                            />
                          </div>
                        )}
                        <div className="w-full sm:w-1/2 space-y-3">
                          <h4 className="text-sm font-bold text-slate-900">
                            Compression Error Residuals
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Error Level Analysis resaves the image at a standard 90% JPEG quality level.
                            Manipulated spliced boundaries or AI face transplants introduce localized compression
                            variance that shines brightly against the background baseline.
                          </p>
                          <div className="space-y-2 pt-2 text-xs font-mono">
                            <div className="flex justify-between py-1 border-b border-slate-100">
                              <span className="text-slate-500">ELA Anomaly Score:</span>
                              <span className="font-bold text-slate-900">
                                {result.forensics.ela.ela_anomaly_score}%
                              </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-100">
                              <span className="text-slate-500">Spatial Inconsistency:</span>
                              <span className="text-slate-700">
                                {result.forensics.ela.spatial_inconsistency}
                              </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-100">
                              <span className="text-slate-500">Mean Compression Delta:</span>
                              <span className="text-slate-700">
                                {result.forensics.ela.mean_compression_error}
                              </span>
                            </div>
                            <div className="flex justify-between py-1">
                              <span className="text-slate-500">Splice Anomaly Status:</span>
                              <span
                                className={
                                  result.forensics.ela.has_localized_splice_anomaly
                                    ? "text-rose-700 font-bold"
                                    : "text-emerald-700 font-semibold"
                                }
                              >
                                {result.forensics.ela.has_localized_splice_anomaly
                                  ? "Localized Discontinuity Detected"
                                  : "Uniform Compression Profile"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 2: 2D FFT Frequency */}
                  {activeForensicTab === "spectrum" && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row gap-6">
                        {result.forensics.frequency.spectrum_visualization_b64 && (
                          <div className="w-full sm:w-1/2 rounded-lg overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
                            <img
                              src={result.forensics.frequency.spectrum_visualization_b64}
                              alt="FFT Spectrum"
                              className="w-full h-auto object-cover"
                            />
                          </div>
                        )}
                        <div className="w-full sm:w-1/2 space-y-3">
                          <h4 className="text-sm font-bold text-slate-900">
                            Fourier Spectral Fingerprint
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Generative Adversarial Networks (StyleGAN, ProGAN) and Latent Diffusion models
                            exhibit periodic grid artifacts and high-frequency spectral spikes caused by
                            convolutional upsampling filters.
                          </p>
                          <div className="space-y-2 pt-2 text-xs font-mono">
                            <div className="flex justify-between py-1 border-b border-slate-100">
                              <span className="text-slate-500">Frequency Anomaly Index:</span>
                              <span className="font-bold text-slate-900">
                                {result.forensics.frequency.frequency_anomaly_score}%
                              </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-100">
                              <span className="text-slate-500">Spectral Decay Ratio:</span>
                              <span className="text-slate-700">
                                {result.forensics.frequency.spectral_decay_ratio}
                              </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-100">
                              <span className="text-slate-500">Azimuthal Variance:</span>
                              <span className="text-slate-700">
                                {result.forensics.frequency.azimuthal_variance}
                              </span>
                            </div>
                            <div className="flex justify-between py-1">
                              <span className="text-slate-500">GAN Grid Artifacts:</span>
                              <span
                                className={
                                  result.forensics.frequency.has_gan_checkerboard_artifacts
                                    ? "text-rose-700 font-bold"
                                    : "text-emerald-700 font-semibold"
                                }
                              >
                                {result.forensics.frequency.has_gan_checkerboard_artifacts
                                  ? "Checkerboard Spikes Identified"
                                  : "Continuous 1/f Natural Decay"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 3: Noise Residual */}
                  {activeForensicTab === "noise" && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row gap-6">
                        {result.forensics.noise.noise_map_visualization_b64 && (
                          <div className="w-full sm:w-1/2 rounded-lg overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
                            <img
                              src={result.forensics.noise.noise_map_visualization_b64}
                              alt="Noise Residual"
                              className="w-full h-auto object-cover"
                            />
                          </div>
                        )}
                        <div className="w-full sm:w-1/2 space-y-3">
                          <h4 className="text-sm font-bold text-slate-900">
                            High-Pass Sensor Noise Residual
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Physical digital camera sensors produce consistent Poisson-Gaussian photon shot noise.
                            Synthetic neural generators frequently generate abnormally smooth skin texture or
                            inconsistent noise variance across facial patches.
                          </p>
                          <div className="space-y-2 pt-2 text-xs font-mono">
                            <div className="flex justify-between py-1 border-b border-slate-100">
                              <span className="text-slate-500">Noise Inconsistency:</span>
                              <span className="font-bold text-slate-900">
                                {result.forensics.noise.noise_inconsistency_score}%
                              </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-100">
                              <span className="text-slate-500">Mean Noise Variance:</span>
                              <span className="text-slate-700">
                                {result.forensics.noise.mean_noise_variance}
                              </span>
                            </div>
                            <div className="flex justify-between py-1">
                              <span className="text-slate-500">Synthetic Smoothness:</span>
                              <span
                                className={
                                  result.forensics.noise.has_synthetic_smoothness
                                    ? "text-rose-700 font-bold"
                                    : "text-emerald-700 font-semibold"
                                }
                              >
                                {result.forensics.noise.has_synthetic_smoothness
                                  ? "Unnatural Zero-Grain Skin"
                                  : "Natural Optical Sensor Noise"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 4: Metadata */}
                  {activeForensicTab === "metadata" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          EXIF & Container Digital Fingerprint
                        </h4>
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700 break-all">
                          <span className="text-slate-500">SHA-256: </span>
                          <span className="text-indigo-700 font-medium">
                            {result.forensics.metadata.sha256_hash}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Integrity Notes:
                        </span>
                        <div className="space-y-1">
                          {result.forensics.metadata.container_notes.map((note, i) => (
                            <div
                              key={i}
                              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center space-x-2"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                              <span>{note}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 5: Decision Reasoning */}
                  {activeForensicTab === "reasoning" && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          Multi-Modal Decision Gatekeeper Reasoning
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Transparent audit log explaining why this verdict was assigned by the fusion engine.
                        </p>
                      </div>

                      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                        {result.reasoning}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="text-slate-500">Primary Determinant:</span>
                          <p className="text-slate-900 font-sans font-medium mt-1">
                            {result.primary_cause}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="text-slate-500">Uncertainty State:</span>
                          <p
                            className={`font-sans font-medium mt-1 ${
                              result.is_uncertain ? "text-amber-700" : "text-emerald-700"
                            }`}
                          >
                            {result.is_uncertain ? "Quarantined / Uncertain" : "Conclusive Assertion"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons: Certificate Issuance & JSON Report */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
                <div className="flex items-center space-x-3">
                  <button
                    id="export-report-btn"
                    onClick={exportReportJson}
                    className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Export JSON Audit Report</span>
                  </button>

                  <button
                    id="print-report-btn"
                    onClick={() => window.print()}
                    className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium border border-slate-200 shadow-xs transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>Print Summary</span>
                  </button>
                </div>

                <div>
                  {issuedCertId ? (
                    <div className="flex items-center space-x-2 text-xs font-mono text-emerald-700 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 font-medium">
                      <Check className="w-4 h-4" />
                      <span>Certified: {issuedCertId}</span>
                    </div>
                  ) : (
                    <button
                      id="issue-cert-btn"
                      disabled={isIssuingCert}
                      onClick={handleIssueCertificate}
                      className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-xs cursor-pointer"
                    >
                      <Award className="w-4 h-4 text-white" />
                      <span>{isIssuingCert ? "Signing Certificate..." : "Issue Authenticity Certificate"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

