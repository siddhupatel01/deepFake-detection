import React from "react";
import { ShieldCheck, Cpu, Database, Award, BookOpen } from "lucide-react";
import { ActiveTab } from "../types";

interface FooterProps {
  setActiveTab: (tab: ActiveTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-500 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1 */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200/60 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-slate-900 font-bold text-base">
                Smart Real-Time Deepfake Detection System
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed mb-4">
              An academic final-year capstone project delivering multi-modal forensic media authentication.
              Combines Error Level Analysis (ELA), 2D-FFT Spectral Artifact Detection, and Sensor Noise Residuals
              with an uncertainty-aware Decision Fusion Gatekeeper.
            </p>
            <div className="flex items-center space-x-3 text-xs text-slate-500 font-mono">
              <span>Backend: FastAPI + Node Runtime</span>
              <span>•</span>
              <span>Storage: SQLite / PostgreSQL</span>
              <span>•</span>
              <span>Classification: 3-Class Fusion</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Forensic Modules
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button 
                  onClick={() => setActiveTab("detection")} 
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  Error Level Analysis (ELA)
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("detection")} 
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  2D-FFT Frequency Spectrum
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("detection")} 
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  Noise Residual Variance
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("auth")} 
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  SHA-256 Media Signatures
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Academic Documentation
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button 
                  onClick={() => setActiveTab("model_info")} 
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  Model Architecture & Weights
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("model_info")} 
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  FaceForensics++ Benchmarks
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("about")} 
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  Research Methodology & Citations
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab("dashboard")} 
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  System Operations Dashboard
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 Academic Final-Year Engineering Project. Open Research & Media Verification Standard.</p>
          <div className="flex items-center space-x-4 mt-2 sm:mt-0">
            <span className="inline-flex items-center text-emerald-700 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
              Genuinely Functional AI Engine
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-600 font-medium">Tri-State Decision: REAL / DEEPFAKE / UNCERTAIN</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
