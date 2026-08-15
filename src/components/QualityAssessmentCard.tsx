import React from "react";
import { 
  Gauge, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  Maximize2, 
  Focus, 
  Sun, 
  Contrast, 
  Activity, 
  FileArchive, 
  UserCheck, 
  Info,
  ShieldAlert
} from "lucide-react";
import { QualityMetrics } from "../types";

interface QualityAssessmentCardProps {
  quality: QualityMetrics;
  isUncertain?: boolean;
}

export const QualityAssessmentCard: React.FC<QualityAssessmentCardProps> = ({ quality, isUncertain }) => {
  const score = quality.quality_score;
  const isSufficient = quality.is_sufficient_for_verdict;
  const details = quality.details;
  const warnings = quality.quality_warnings || quality.quality_issues || [];

  const getScoreColor = (val: number) => {
    if (val >= 75) return { text: "text-emerald-700", bg: "bg-emerald-500", light: "bg-emerald-50 text-emerald-800 border-emerald-200" };
    if (val >= 45) return { text: "text-blue-700", bg: "bg-blue-500", light: "bg-blue-50 text-blue-800 border-blue-200" };
    return { text: "text-amber-700", bg: "bg-amber-500", light: "bg-amber-50 text-amber-800 border-amber-200" };
  };

  const scoreTheme = getScoreColor(score);

  return (
    <div id="quality-assessment-module" className="space-y-5">
      {/* Top Overview Score Card */}
      <div className="p-5 rounded-xl bg-slate-900 text-white shadow-xs border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0">
              <Gauge className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Image Quality Assessment
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${
                    isSufficient
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  }`}
                >
                  {isSufficient ? "Forensic Threshold Met" : "Degraded / Low Quality"}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-100 mt-0.5">
                Composite Quality Index
              </h3>
            </div>
          </div>

          <div className="flex items-baseline space-x-2 sm:text-right">
            <span className={`text-3xl sm:text-4xl font-extrabold font-mono ${score >= 45 ? "text-emerald-400" : "text-amber-400"}`}>
              {score.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-400">/ 100</span>
          </div>
        </div>

        {/* Linear score meter */}
        <div className="mt-4 space-y-1.5">
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>Low Quality (0)</span>
            <span>Threshold (45)</span>
            <span>Optimal (100)</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden relative">
            <div
              className={`h-full transition-all duration-500 ${score >= 45 ? "bg-gradient-to-r from-indigo-500 to-emerald-400" : "bg-gradient-to-r from-rose-500 to-amber-400"}`}
              style={{ width: `${Math.min(100, Math.max(5, score))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quality Gatekeeper Warning Banner (when insufficient) */}
      {(!isSufficient || score < 45 || warnings.length > 0) && (
        <div
          id="quality-gatekeeper-alert"
          className={`p-4 rounded-xl border ${
            !isSufficient
              ? "bg-amber-50/90 border-amber-200 text-amber-950"
              : "bg-blue-50/90 border-blue-200 text-blue-950"
          } shadow-xs space-y-2`}
        >
          <div className="flex items-start space-x-2.5">
            {!isSufficient ? (
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <p className="font-bold text-xs sm:text-sm">
                {!isSufficient
                  ? "UNCERTAIN — Image quality is insufficient for reliable analysis."
                  : "Quality Diagnostics Notice"}
              </p>
              <p className="text-xs leading-relaxed opacity-90">
                {!isSufficient
                  ? "The forensic gatekeeper intercepted degraded media characteristics to prevent false assertion. Neural and spectral deepfake indicators require high pixel fidelity."
                  : "Minor compression or lighting deviations were identified during mathematical pre-processing."}
              </p>
              {warnings.length > 0 && (
                <ul className="mt-2 space-y-1 pl-1">
                  {warnings.map((w, idx) => (
                    <li key={idx} className="text-xs font-mono flex items-start space-x-1.5">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7 Detailed Mathematical Quality Metric Tiles */}
      {details && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {/* 1. Resolution Quality */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Maximize2 className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Resolution</span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-900">
                {details.resolution.score}%
              </span>
            </div>
            <div className="text-xs font-mono text-slate-600 space-y-0.5">
              <p>Dimensions: <span className="font-bold text-slate-900">{details.resolution.width} × {details.resolution.height} px</span></p>
              <p>Megapixels: <span className="text-slate-800">{details.resolution.megapixels} MP</span></p>
              <p className={details.resolution.is_sufficient ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                {details.resolution.is_sufficient ? "✓ Meets Forensic Size (≥128px)" : "⚠ Below Forensic Size"}
              </p>
            </div>
          </div>

          {/* 2. Blur / Sharpness (Laplacian Variance) */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Focus className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Sharpness / Blur</span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-900">
                {details.blur.score}%
              </span>
            </div>
            <div className="text-xs font-mono text-slate-600 space-y-0.5">
              <p>Laplacian Var: <span className="font-bold text-slate-900">{details.blur.sharpness_variance}</span></p>
              <p>Threshold: <span className="text-slate-800">≥ 45.0 required</span></p>
              <p className={!details.blur.is_blurry ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                {!details.blur.is_blurry ? "✓ Crisp Edge Definition" : "⚠ Severe Motion / Lens Blur"}
              </p>
            </div>
          </div>

          {/* 3. Brightness & Exposure */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sun className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Brightness</span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-900">
                {details.brightness.score}%
              </span>
            </div>
            <div className="text-xs font-mono text-slate-600 space-y-0.5">
              <p>Mean Luminance: <span className="font-bold text-slate-900">{details.brightness.mean_brightness} / 255</span></p>
              <p>Exposure: <span className="capitalize text-slate-800">{details.brightness.exposure_status}</span></p>
              <p className={details.brightness.exposure_status === "optimal" ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                {details.brightness.exposure_status === "optimal" ? "✓ Balanced Lighting" : "⚠ Clipping / Extreme Exposure"}
              </p>
            </div>
          </div>

          {/* 4. Contrast Profile */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Contrast className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Contrast (RMS)</span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-900">
                {details.contrast.score}%
              </span>
            </div>
            <div className="text-xs font-mono text-slate-600 space-y-0.5">
              <p>RMS Dev: <span className="font-bold text-slate-900">σ = {details.contrast.contrast_std}</span></p>
              <p>Dynamic Range: <span className="text-slate-800">{details.contrast.is_flat ? "Constrained" : "Normal"}</span></p>
              <p className={!details.contrast.is_flat ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                {!details.contrast.is_flat ? "✓ High Dynamic Contrast" : "⚠ Flat Gray Profile"}
              </p>
            </div>
          </div>

          {/* 5. Sensor Noise Level */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Sensor Noise</span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-900">
                {details.noise.score}%
              </span>
            </div>
            <div className="text-xs font-mono text-slate-600 space-y-0.5">
              <p>Residual Variance: <span className="font-bold text-slate-900">{details.noise.noise_variance}</span></p>
              <p>Characteristics: <span className="text-slate-800">{details.noise.has_excessive_noise ? "Distorted Grain" : "Poisson-Gaussian"}</span></p>
              <p className={!details.noise.has_excessive_noise ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                {!details.noise.has_excessive_noise ? "✓ Natural Grain Profile" : "⚠ Excessive Distortion"}
              </p>
            </div>
          </div>

          {/* 6. Compression & Artifacts */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileArchive className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Compression</span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-900">
                {details.compression.score}%
              </span>
            </div>
            <div className="text-xs font-mono text-slate-600 space-y-0.5">
              <p>8×8 Blockiness: <span className="font-bold text-slate-900">{details.compression.blockiness_metric}</span></p>
              <p>Bytes / Pixel: <span className="text-slate-800">{details.compression.compression_ratio} BPP</span></p>
              <p className={!details.compression.is_heavily_compressed ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                {!details.compression.is_heavily_compressed ? "✓ Low Compression Loss" : "⚠ Heavy JPEG Quantization"}
              </p>
            </div>
          </div>

          {/* 7. Usable Face Size */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 sm:col-span-2 lg:col-span-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Usable Facial Region</span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-900">
                {details.usable_face_size.score}%
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono text-slate-600">
              <p>Face Area: <span className="font-bold text-slate-900">{details.usable_face_size.face_width} × {details.usable_face_size.face_height} px</span></p>
              <p>Image Coverage: <span className="font-bold text-slate-900">{details.usable_face_size.face_coverage_pct}%</span></p>
              <p className={details.usable_face_size.is_sufficient ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                {details.usable_face_size.is_sufficient ? "✓ Sufficient Facial Resolution (≥64px)" : "⚠ Face Region Too Small"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
