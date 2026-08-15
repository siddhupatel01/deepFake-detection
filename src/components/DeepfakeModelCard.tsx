import React from "react";
import { 
  Cpu, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  HardDrive, 
  Layers, 
  FileCode, 
  HelpCircle,
  Zap,
  ShieldCheck,
  Info
} from "lucide-react";
import { MLModelMetrics } from "../types";

interface DeepfakeModelCardProps {
  mlModel: MLModelMetrics;
}

export const DeepfakeModelCard: React.FC<DeepfakeModelCardProps> = ({ mlModel }) => {
  const isConfigured = mlModel.is_configured;

  return (
    <div className="space-y-6">
      {/* Header Status Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div className="flex items-center space-x-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              isConfigured
                ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                : "bg-amber-50 border-amber-200 text-amber-600"
            }`}
          >
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {isConfigured ? "Deepfake Neural Classifier" : "Neural Model Status"}
              </h3>
              <span
                className={`text-[11px] font-mono px-2 py-0.5 rounded-md font-semibold border ${
                  isConfigured
                    ? "bg-emerald-100/80 text-emerald-800 border-emerald-300"
                    : "bg-amber-100/80 text-amber-800 border-amber-300"
                }`}
              >
                {isConfigured ? "CHECKPOINT LOADED" : "MODEL NOT CONFIGURED"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isConfigured
                ? `Running neural inference with ${mlModel.architecture} (${mlModel.model_version})`
                : "No trained checkpoint loaded in environment. Zero synthetic/fabricated predictions."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-slate-600">
          <span className="px-2.5 py-1 rounded bg-white border border-slate-200 shadow-2xs">
            Device: <strong className="text-slate-900">{mlModel.device}</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-white border border-slate-200 shadow-2xs">
            Ver: <strong className="text-slate-900">{mlModel.model_version}</strong>
          </span>
        </div>
      </div>

      {/* Case 1: Model is Configured -> Show genuine real/fake predictions */}
      {isConfigured && (
        <div className="space-y-6">
          {/* Main Probabilities Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Real Probability */}
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1">
              <p className="text-xs font-semibold text-emerald-900 uppercase tracking-wider">
                Authentic / Real Probability
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 font-mono">
                {((mlModel.real_probability ?? 0) * 100).toFixed(1)}%
              </p>
              <p className="text-[11px] text-emerald-600">P(Real) output tensor</p>
            </div>

            {/* Fake Probability */}
            <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200 space-y-1">
              <p className="text-xs font-semibold text-rose-900 uppercase tracking-wider">
                Deepfake / Manipulated Probability
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-rose-700 font-mono">
                {((mlModel.fake_probability ?? 0) * 100).toFixed(1)}%
              </p>
              <p className="text-[11px] text-rose-600">P(Fake) output tensor</p>
            </div>

            {/* Latency & Device */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Inference Latency</span>
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono">
                {(mlModel.inference_time_ms ?? 0).toFixed(1)} ms
              </p>
              <p className="text-[11px] text-slate-500 font-mono">
                Runtime: {mlModel.device.toUpperCase()} ({mlModel.faces_analyzed} ROI evaluated)
              </p>
            </div>
          </div>

          {/* Per-Face Breakdown if multiple faces */}
          {mlModel.face_scores && mlModel.face_scores.length > 1 && (
            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Per-Face Neural Inference Breakdown ({mlModel.face_scores.length} Faces)</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {mlModel.face_scores.map((fs) => (
                  <div key={fs.faceId} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-900 font-mono">
                      <span>Face #{fs.faceId}</span>
                      <span className="text-slate-500">{fs.inferenceTimeMs.toFixed(1)} ms</span>
                    </div>
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-emerald-700">Real: {(fs.realProbability * 100).toFixed(1)}%</span>
                      <span className="text-rose-700">Fake: {(fs.fakeProbability * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Case 2: Model Not Configured -> Detailed, honest instructions and checkpoint placement guidelines */}
      {!isConfigured && (
        <div className="space-y-6">
          {/* Quarantine / No Fabrication Notice */}
          <div className="p-5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-amber-900">
                  Model Not Configured — No Predictions Fabricated
                </h4>
                <p className="text-xs text-amber-800 leading-relaxed">
                  In compliance with scientific forensics standards, the neural deepfake classifier does not fabricate
                  predictions or simulate random numbers when a trained model checkpoint is not present in the environment.
                  Signal-level forensic analyses (Error Level Analysis, 2D-FFT Fourier spectrum, and Noise consistency) remain fully operational.
                </p>
              </div>
            </div>
          </div>

          {/* Checkpoint Placement & Configuration Guide */}
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs space-y-5">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
              <FileCode className="w-5 h-5 text-indigo-600" />
              <h4 className="text-sm font-bold text-slate-900">How to Load a Trained Checkpoint</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Step 1 */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-mono text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  <h5 className="text-xs font-bold text-slate-900">Place Checkpoint in Directory</h5>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Copy your trained ONNX model file to the <code className="text-indigo-600 font-mono">models/</code> directory:
                </p>
                <div className="p-2.5 rounded bg-slate-900 text-emerald-400 font-mono text-[11px]">
                  models/deepfake_model.onnx
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-mono text-xs flex items-center justify-center font-bold">
                    2
                  </span>
                  <h5 className="text-xs font-bold text-slate-900">Configure Environment Variables</h5>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Alternatively, set the path and version via environment variables in <code className="text-indigo-600 font-mono">.env</code>:
                </p>
                <div className="p-2.5 rounded bg-slate-900 text-slate-200 font-mono text-[11px] space-y-0.5">
                  <p><span className="text-slate-400">DEEPFAKE_MODEL_PATH=</span><span className="text-emerald-400">"models/checkpoint.onnx"</span></p>
                  <p><span className="text-slate-400">DEEPFAKE_MODEL_VERSION=</span><span className="text-emerald-400">"v2.1.0-xception"</span></p>
                  <p><span className="text-slate-400">DEEPFAKE_MODEL_DEVICE=</span><span className="text-emerald-400">"auto"</span></p>
                </div>
              </div>
            </div>

            {/* Supported Architecture Backbones */}
            <div className="space-y-2 pt-2">
              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Supported Pretrained Architectures
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {[
                  { name: "Xception", desc: "FaceForensics++ benchmark (299×299)" },
                  { name: "EfficientNet-B4 / V2", desc: "Celeb-DF & DFDC champion (224×224)" },
                  { name: "ConvNeXt-Base", desc: "Modern convolutional backbone (224×224)" },
                  { name: "Vision Transformer (ViT-B/16)", desc: "Patch self-attention backbone (224×224)" },
                  { name: "Swin Transformer", desc: "Shifted window patch hierarchy (224×224)" },
                  { name: "Custom ONNX Binary", desc: "Any 2-class or 1-class sigmoid tensor" },
                ].map((arch) => (
                  <div key={arch.name} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <strong className="text-slate-900 block font-mono">{arch.name}</strong>
                    <span className="text-slate-500 text-[11px]">{arch.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
