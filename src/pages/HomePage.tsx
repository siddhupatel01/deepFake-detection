import React from "react";
import { 
  ShieldCheck, 
  Scan, 
  Video, 
  Award, 
  Cpu, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  ArrowRight, 
  Sparkles,
  Search,
  Activity,
  FileCheck,
  Eye
} from "lucide-react";
import { ActiveTab } from "../types";

interface HomePageProps {
  setActiveTab: (tab: ActiveTab) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ setActiveTab }) => {
  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-12 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Academic Final-Year Project Presentation</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Smart Real-Time Deepfake Detection & <br />
            <span className="text-indigo-600">
              Digital Media Authentication System
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            A comprehensive, multi-modal forensic AI framework designed to detect AI-generated face swaps,
            diffusion syntheses, and localized manipulations. Features genuine <strong className="text-slate-800">Error Level Analysis (ELA)</strong>,
            <strong className="text-slate-800"> 2D-FFT frequency spectrum decomposition</strong>, and an uncertainty-aware <strong className="text-slate-800">Decision Gatekeeper</strong>.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              id="hero-start-detection-btn"
              onClick={() => setActiveTab("detection")}
              className="flex items-center space-x-2 px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all shadow-xs hover:-translate-y-0.5 cursor-pointer"
            >
              <Scan className="w-4 h-4" />
              <span>Launch Image Forensics</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="hero-live-webcam-btn"
              onClick={() => setActiveTab("live")}
              className="flex items-center space-x-2 px-5 py-3 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm border border-slate-200 shadow-xs transition-colors cursor-pointer"
            >
              <Video className="w-4 h-4 text-emerald-600" />
              <span>Live Webcam Stream</span>
            </button>

            <button
              id="hero-verify-cert-btn"
              onClick={() => setActiveTab("auth")}
              className="flex items-center space-x-2 px-5 py-3 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm border border-slate-200 shadow-xs transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-indigo-600" />
              <span>Media Authentication</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3-Class Decision Philosophy (REAL, DEEPFAKE, UNCERTAIN) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">
            Strict Tri-State Forensic Classification
          </h2>
          <p className="text-sm text-slate-500">
            Unlike superficial binary classifiers, our forensic pipeline rigorously accounts for input degradation,
            compression artifacts, and sensor noise to prevent dangerous false positives.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Real */}
          <div className="p-6 rounded-xl bg-white border border-emerald-200/90 shadow-xs relative overflow-hidden">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-emerald-800">REAL</h3>
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                Risk &lt; 38%
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Assigned when natural optical sensor characteristics are verified across all streams: continuous 1/f spectral decay,
              homogeneous Poisson-Gaussian sensor noise, uniform JPEG compression tables, and authentic camera metadata.
            </p>
          </div>

          {/* Deepfake */}
          <div className="p-6 rounded-xl bg-white border border-rose-200/90 shadow-xs relative overflow-hidden">
            <div className="w-11 h-11 rounded-lg bg-rose-50 border border-rose-200/80 flex items-center justify-center mb-4">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-rose-800">DEEPFAKE</h3>
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                Risk &gt; 62%
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Assigned when multiple independent forensic markers trigger: periodic 2D-FFT GAN checkerboard spikes, localized
              Error Level Analysis compression variance around facial boundaries, or unnatural skin micro-smoothing.
            </p>
          </div>

          {/* Uncertain */}
          <div className="p-6 rounded-xl bg-white border border-amber-200/90 shadow-xs relative overflow-hidden">
            <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center mb-4">
              <HelpCircle className="w-5 h-5 text-amber-600" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-amber-800">UNCERTAIN</h3>
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                Mandatory Gate
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-800">Mandatory Quality Gatekeeper:</strong> Automatically invoked when image resolution is degraded (&lt; 128px),
              Laplacian blur variance is severe, exposure is washed out, or forensic signals exhibit conflicting evidence.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive System Pipeline Flowchart */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-1.5">
              Multi-Stream Forensic Architecture
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              End-to-end signal processing and machine learning workflow from input ingestion to certified verification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 relative">
            {/* Step 1 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  STAGE 01
                </span>
                <Scan className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Input Preprocessing</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Face ROI detection, landmark alignment, and Laplacian blur & contrast quality validation.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  STAGE 02
                </span>
                <Layers className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Error Level Analysis</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Re-quantization at 90% quality to isolate compression variance and face-splice boundary edges.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  STAGE 03
                </span>
                <Activity className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">2D-FFT Frequency</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Fourier power spectrum analysis to uncover GAN upsampling artifacts and azimuthal spikes.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                  STAGE 04
                </span>
                <Cpu className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Decision Fusion</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Calibrated multi-stream fusion engine resolving forensic indicators into REAL, DEEPFAKE, or UNCERTAIN.
                </p>
              </div>
            </div>

            {/* Step 5 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                  STAGE 05
                </span>
                <Award className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Media Certificate</h4>
                <p className="text-xs text-slate-500 mt-1">
                  SHA-256 fingerprinting and digital cryptographic authenticity token generation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Launch Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div 
            onClick={() => setActiveTab("detection")}
            className="p-6 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm cursor-pointer group transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Scan className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
              Image Forensic Scan
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Upload any JPG/PNG file to generate full ELA residual maps, FFT spectrum, and confidence metrics.
            </p>
          </div>

          <div 
            onClick={() => setActiveTab("live")}
            className="p-6 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm cursor-pointer group transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Video className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-emerald-600 transition-colors">
              Live Webcam Stream
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Continuous real-time video snapshot forensics with live latency metrics and temporal log graphs.
            </p>
          </div>

          <div 
            onClick={() => setActiveTab("auth")}
            className="p-6 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm cursor-pointer group transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
              Digital Authentication
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Issue tamper-evident cryptographic authenticity certificates and verify image hashes against the ledger.
            </p>
          </div>

          <div 
            onClick={() => setActiveTab("model_info")}
            className="p-6 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm cursor-pointer group transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
              Model Specifications
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Review multi-stream CNN/Transformer backbones, benchmark evaluations, and mathematical formulas.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
