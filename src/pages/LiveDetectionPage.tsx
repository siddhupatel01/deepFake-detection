import React, { useState, useEffect, useRef } from "react";
import { 
  Video, 
  VideoOff, 
  Play, 
  Square, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Activity, 
  Clock, 
  ShieldCheck,
  Camera
} from "lucide-react";
import { LiveFrameResult, VerdictType } from "../types";
import { analyzeLiveFrame } from "../services/api";

export const LiveDetectionPage: React.FC = () => {
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [intervalMs, setIntervalMs] = useState<number>(1000);
  const [latestResult, setLatestResult] = useState<LiveFrameResult | null>(null);
  const [frameHistory, setFrameHistory] = useState<LiveFrameResult[]>([]);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [fps, setFps] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<any>(null);

  // Start Camera
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsStreaming(true);
    } catch (err: any) {
      setCameraError(
        "Camera access denied or unavailable in this container environment. You can use Simulated Live Feed Mode to test real-time frame processing."
      );
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    setIsAnalyzing(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Capture Single Frame & Analyze
  const captureAndAnalyzeFrame = async () => {
    let frameB64 = "";

    if (isStreaming && videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        frameB64 = canvas.toDataURL("image/jpeg", 0.85);
      }
    } else {
      // Simulated live camera frame for testing when camera is unavailable
      const simCanvas = document.createElement("canvas");
      simCanvas.width = 400;
      simCanvas.height = 400;
      const ctx = simCanvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, 400, 400);
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(200, 200, 80 + Math.sin(Date.now() / 500) * 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "14px sans-serif";
        ctx.fillText("LIVE CAMERA SIMULATION FRAME", 60, 40);
        frameB64 = simCanvas.toDataURL("image/jpeg", 0.85);
      }
    }

    if (!frameB64) return;

    try {
      const res = await analyzeLiveFrame(frameB64);
      setLatestResult(res);
      setFrameHistory((prev) => [res, ...prev.slice(0, 19)]);
    } catch (e) {
      console.error("Live frame analysis error", e);
    }
  };

  // Toggle Live Analysis Loop
  const toggleAnalysisLoop = () => {
    if (isAnalyzing) {
      setIsAnalyzing(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    } else {
      setIsAnalyzing(true);
      captureAndAnalyzeFrame();
      timerRef.current = setInterval(() => {
        captureAndAnalyzeFrame();
      }, intervalMs);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const getVerdictPill = (verdict: VerdictType) => {
    switch (verdict) {
      case "REAL":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "DEEPFAKE":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "UNCERTAIN":
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-3">
            <Video className="w-8 h-8 text-emerald-600" />
            <span>Real-Time Live Video Forensics</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Continuous temporal webcam stream inspection with instantaneous spatial-frequency artifact detection.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-3">
          {!isStreaming ? (
            <button
              id="start-camera-btn"
              onClick={startCamera}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors shadow-xs cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Connect Camera</span>
            </button>
          ) : (
            <button
              id="stop-camera-btn"
              onClick={stopCamera}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-medium text-xs transition-colors cursor-pointer"
            >
              <VideoOff className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          )}

          <button
            id="toggle-live-analysis-btn"
            onClick={toggleAnalysisLoop}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-xs cursor-pointer ${
              isAnalyzing
                ? "bg-amber-600 hover:bg-amber-700 text-white"
                : "bg-indigo-600 hover:bg-indigo-700 text-white"
            }`}
          >
            {isAnalyzing ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Pause Live Loop</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Live Inspection</span>
              </>
            )}
          </button>
        </div>
      </div>

      {cameraError && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2.5">
            <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{cameraError}</span>
          </div>
          <button
            onClick={toggleAnalysisLoop}
            className="px-3 py-1 rounded-lg bg-amber-600 text-white font-semibold text-xs shrink-0 hover:bg-amber-700 transition-colors cursor-pointer"
          >
            Run Synthetic Loop
          </button>
        </div>
      )}

      {/* Main Grid: Stream & HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Video Viewport & Overlay (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video flex items-center justify-center shadow-md">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${isStreaming ? "block" : "hidden"}`}
            />
            <canvas ref={canvasRef} className="hidden" />

            {!isStreaming && (
              <div className="text-center space-y-3 p-6">
                <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                  <Video className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300">Live Camera Standby</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                    Click "Connect Camera" above or launch the synthetic test stream to start analyzing live video frames.
                  </p>
                </div>
              </div>
            )}

            {/* Target Face Framing Guide HUD Overlay */}
            {isStreaming && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-8">
                <div className="w-56 h-72 border-2 border-dashed border-indigo-400/70 rounded-3xl relative flex items-center justify-center">
                  <div className="absolute -top-3 px-3 py-0.5 rounded bg-slate-900/90 border border-indigo-400 text-[10px] font-mono text-indigo-300 font-semibold">
                    FACIAL FORENSIC ROI
                  </div>
                  <div className="w-3 h-3 border-t-2 border-l-2 border-indigo-400 absolute top-2 left-2" />
                  <div className="w-3 h-3 border-t-2 border-r-2 border-indigo-400 absolute top-2 right-2" />
                  <div className="w-3 h-3 border-b-2 border-l-2 border-indigo-400 absolute bottom-2 left-2" />
                  <div className="w-3 h-3 border-b-2 border-r-2 border-indigo-400 absolute bottom-2 right-2" />
                </div>
              </div>
            )}

            {/* Live Indicator Pill */}
            {isAnalyzing && (
              <div className="absolute top-4 left-4 flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-950/90 border border-rose-600/80 text-rose-200 text-xs font-mono backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span className="font-semibold">LIVE INFERENCE ACTIVE</span>
              </div>
            )}

            {/* Live Verdict HUD Tag */}
            {latestResult && (
              <div className="absolute bottom-4 left-4 right-4 p-3 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400">FRAME VERDICT:</span>
                  <span
                    className={`px-2.5 py-0.5 rounded font-bold uppercase text-xs border ${getVerdictPill(
                      latestResult.verdict
                    )}`}
                  >
                    {latestResult.verdict}
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-slate-200">
                  <span>CONF: {latestResult.confidence_score}%</span>
                  <span>LATENCY: {latestResult.processing_time_ms.toFixed(0)} ms</span>
                </div>
              </div>
            )}
          </div>

          {/* Sample Interval Tuning */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-200 shadow-xs text-xs text-slate-600">
            <div className="flex items-center space-x-2 font-mono">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span className="font-medium text-slate-700">Inference Frequency:</span>
            </div>
            <div className="flex items-center space-x-2">
              {[500, 1000, 2000].map((ms) => (
                <button
                  key={ms}
                  onClick={() => setIntervalMs(ms)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                    intervalMs === ms
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold"
                      : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  {ms >= 1000 ? `${ms / 1000}s` : `${ms}ms`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live Telemetry & Historical Frame Log (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Real-Time Telemetry Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs text-center">
              <p className="text-[10px] font-mono uppercase text-slate-500 font-medium">ELA Anomaly</p>
              <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                {latestResult ? `${latestResult.ela_anomaly.toFixed(1)}%` : "--"}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs text-center">
              <p className="text-[10px] font-mono uppercase text-slate-500 font-medium">2D-FFT Spike</p>
              <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                {latestResult ? `${latestResult.frequency_anomaly.toFixed(1)}%` : "--"}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs text-center">
              <p className="text-[10px] font-mono uppercase text-slate-500 font-medium">Noise Var</p>
              <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                {latestResult ? `${latestResult.noise_anomaly.toFixed(1)}%` : "--"}
              </p>
            </div>
          </div>

          {/* Temporal Frame Log */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Activity className="w-4 h-4 text-indigo-600" />
                <span>Temporal Frame Log</span>
              </h3>
              <span className="text-xs font-mono text-slate-500">
                {frameHistory.length} frames evaluated
              </span>
            </div>

            {frameHistory.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No frames evaluated yet. Start live inspection to view temporal stream data.
              </div>
            ) : (
              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {frameHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs font-mono"
                  >
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getVerdictPill(
                          item.verdict
                        )}`}
                      >
                        {item.verdict}
                      </span>
                      <span className="text-slate-800 font-semibold">{item.confidence_score}%</span>
                    </div>
                    <div className="flex items-center space-x-3 text-slate-500 text-[11px]">
                      <span>{item.processing_time_ms.toFixed(0)}ms</span>
                      <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
