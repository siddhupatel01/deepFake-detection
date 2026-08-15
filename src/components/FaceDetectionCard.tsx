import React from "react";
import { UserCheck, Users, ShieldAlert, Scan, Eye, AlertTriangle, CheckCircle2 } from "lucide-react";
import { FaceDetectionInfo, DetectedFaceItem } from "../types";

interface FaceDetectionCardProps {
  faceDetection?: FaceDetectionInfo;
  facesDetectedCount: number;
  faceBoundingBoxes?: Array<{ x: number; y: number; width: number; height: number; confidence?: number; id?: number }>;
  faceCrops?: string[];
  isUncertain?: boolean;
}

export const FaceDetectionCard: React.FC<FaceDetectionCardProps> = ({
  faceDetection,
  facesDetectedCount,
  faceBoundingBoxes,
  faceCrops,
  isUncertain,
}) => {
  const count = faceDetection ? faceDetection.faces_count : facesDetectedCount;
  const faces = faceDetection?.faces || [];
  const status = faceDetection?.status || (count === 0 ? "NO_FACES" : count === 1 ? "ONE_FACE" : "MULTIPLE_FACES");

  return (
    <div id="face-detection-module" className="space-y-4">
      {/* Top Face Detection Summary Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center space-x-3.5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            count > 0 ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30" : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
          }`}>
            {count > 1 ? (
              <Users className="w-5 h-5" />
            ) : count === 1 ? (
              <UserCheck className="w-5 h-5" />
            ) : (
              <ShieldAlert className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Computer Vision Pipeline
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase ${
                  count > 0
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                }`}
              >
                {count === 0 ? "0 Faces" : count === 1 ? "Single Subject" : `${count} Independent Faces`}
              </span>
            </div>
            <h4 className="text-base font-bold text-slate-100 flex items-center gap-1.5 mt-0.5">
              <span>Faces detected:</span>
              <span className={`font-mono text-lg ${count > 0 ? "text-indigo-400" : "text-amber-400"}`}>
                {count}
              </span>
            </h4>
          </div>
        </div>

        <div className="text-xs font-mono text-slate-300 flex items-center space-x-2 sm:text-right">
          {count > 0 ? (
            <span className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-emerald-400">
              ✓ Multi-Scale Spatial ROI Active
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-amber-400">
              ⚠ No Facial Landmarks Found
            </span>
          )}
        </div>
      </div>

      {/* No Face Warning Banner */}
      {count === 0 && (
        <div
          id="no-face-warning-card"
          className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 shadow-xs space-y-2"
        >
          <div className="flex items-start space-x-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-bold text-amber-900">
                Facial deepfake analysis cannot be reliably performed
              </p>
              <p className="text-xs text-amber-800 leading-relaxed">
                The computer vision face detector analyzed the full image buffer and found <strong>0 detectable human facial regions</strong>. 
                Facial deepfake classification requires detectable face landmarks, iris patterns, and skin boundary gradients. To prevent false assertions, non-facial images are quarantined as <strong>UNCERTAIN</strong> rather than authentic.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Detected Faces Grid (Individual Crops & Detailed Metrics) */}
      {faces.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Isolated Face Crops ({faces.length})
            </span>
            <span className="text-xs font-mono text-slate-500">
              Every face is processed independently
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {faces.map((face) => (
              <div
                key={face.id}
                id={`detected-face-card-${face.id}`}
                className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3 hover:border-indigo-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-mono font-bold">
                    Face #{face.id}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                    {Math.round(face.confidence * 100)}% Conf
                  </span>
                </div>

                {/* Face Crop Image */}
                <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center group">
                  {face.face_crop_base64 ? (
                    <img
                      src={face.face_crop_base64}
                      alt={`Detected Face #${face.id}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Scan className="w-8 h-8 text-slate-600" />
                  )}
                  <div className="absolute bottom-1.5 left-1.5 right-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-xs text-[10px] font-mono text-white text-center">
                    {face.box.width} × {face.box.height} px
                  </div>
                </div>

                {/* Granular Bounding Box Coordinates */}
                <div className="text-[11px] font-mono text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-150 space-y-0.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Origin (X, Y):</span>
                    <span className="font-bold text-slate-800">
                      ({face.box.x}, {face.box.y})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Coverage:</span>
                    <span className="font-bold text-slate-800">
                      {face.face_metrics.coverage_pct}% of image
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Aspect Ratio:</span>
                    <span className="font-bold text-slate-800">
                      {face.face_metrics.aspect_ratio} : 1
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
