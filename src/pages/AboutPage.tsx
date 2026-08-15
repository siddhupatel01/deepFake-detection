import React, { useState } from "react";
import { 
  Info, 
  BookOpen, 
  GraduationCap, 
  Code2, 
  ShieldCheck, 
  Copy, 
  Check, 
  FileText,
  Terminal,
  Cpu
} from "lucide-react";

export const AboutPage: React.FC = () => {
  const [copiedBibtex, setCopiedBibtex] = useState<boolean>(false);

  const bibtexCitation = `@article{deepfake_forensics_2026,
  title={Smart Real-Time Deepfake Detection and Digital Media Authentication System},
  author={Final-Year Engineering Project Team},
  journal={Department of Computer Science & Artificial Intelligence},
  year={2026},
  publisher={Academic Capstone Repository}
}`;

  const copyBibtex = () => {
    navigator.clipboard.writeText(bibtexCitation);
    setCopiedBibtex(true);
    setTimeout(() => setCopiedBibtex(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-3">
          <Info className="w-8 h-8 text-indigo-600" />
          <span>About the Academic Project</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-3xl">
          Comprehensive project overview, problem motivation, literature review references, and technological stack documentation.
        </p>
      </div>

      {/* Project Overview Card */}
      <div className="p-8 rounded-xl bg-white border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Academic Final-Year Capstone Project
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Smart Real-Time Deepfake Detection and Digital Media Authentication System
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <p>
            The rapid democratization of Generative Adversarial Networks (StyleGAN, ProGAN) and Latent Diffusion Models
            (Stable Diffusion, Midjourney, FLUX) has created unprecedented challenges for media integrity, journalism,
            and legal evidence verification.
          </p>
          <p>
            Existing deepfake detection systems suffer from severe generalizability collapse when presented with compressed,
            noisy, or cross-domain social media images, leading to excessive false positive rates.
          </p>
          <p>
            Our research introduces a <strong className="text-slate-900 font-semibold">Tri-State Multi-Stream Forensic Framework</strong> that unifies spatial Error Level Analysis,
            2D-FFT frequency domain spectral analysis, and sensor noise variance estimation with an uncertainty-aware Decision Gatekeeper.
            Crucially, degraded media or contradictory forensic markers are quarantined with an <strong className="text-slate-900 font-semibold">UNCERTAIN</strong> status rather than
            producing unreliable binary verdicts.
          </p>
        </div>
      </div>

      {/* Technology Stack Grid */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <Code2 className="w-5 h-5 text-indigo-600" />
          <span>Technology Architecture Stack</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5">
            <span className="text-xs font-mono uppercase text-indigo-600 font-bold">Frontend UI</span>
            <ul className="text-xs text-slate-600 space-y-1.5 font-mono">
              <li>• React 19 (TypeScript)</li>
              <li>• Vite Build Toolchain</li>
              <li>• Tailwind CSS v4</li>
              <li>• Lucide Icons</li>
            </ul>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5">
            <span className="text-xs font-mono uppercase text-emerald-600 font-bold">Backend API</span>
            <ul className="text-xs text-slate-600 space-y-1.5 font-mono">
              <li>• Python 3.10+ FastAPI</li>
              <li>• Node.js Express Bridge</li>
              <li>• Async REST Endpoints</li>
              <li>• Pydantic v2 Settings</li>
            </ul>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5">
            <span className="text-xs font-mono uppercase text-purple-600 font-bold">AI & Computer Vision</span>
            <ul className="text-xs text-slate-600 space-y-1.5 font-mono">
              <li>• PyTorch 2.5</li>
              <li>• OpenCV (cv2)</li>
              <li>• Pillow (PIL) ImageChops</li>
              <li>• NumPy &amp; SciPy 2D-FFT</li>
            </ul>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5">
            <span className="text-xs font-mono uppercase text-amber-600 font-bold">Persistence & Security</span>
            <ul className="text-xs text-slate-600 space-y-1.5 font-mono">
              <li>• SQLite / PostgreSQL</li>
              <li>• SQLAlchemy 2.0 Async</li>
              <li>• SHA-256 Cryptography</li>
              <li>• Tamper-Evident Signatures</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Literature Review & References */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <span>Key Literature References & Citations</span>
        </h3>

        <div className="space-y-3">
          {[
            {
              title: "FaceForensics++: Learning to Detect Manipulated Facial Images",
              authors: "A. Rossler, D. Cozzolino, L. Luisa, J. Thies, M. Nießner",
              conference: "IEEE International Conference on Computer Vision (ICCV)",
              year: "2019",
            },
            {
              title: "Celeb-DF: A Large-scale Challenging Dataset for DeepFake Forensics",
              authors: "Y. Li, X. Yang, P. Sun, H. Qi, S. Lyu",
              conference: "IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)",
              year: "2020",
            },
            {
              title: "Leveraging Frequency Analysis for Deep Fake Image Recognition",
              authors: "J. Frank, T. Eisenhofer, L. Schönherr, A. Fischer, D. Kolossa, T. Holz",
              conference: "International Conference on Machine Learning (ICML)",
              year: "2020",
            },
            {
              title: "Exposing Digital Forgeries in JPEG Images with Error Level Analysis",
              authors: "N. Krawetz",
              conference: "Hacker Factor Solutions Whitepaper",
              year: "2007",
            },
          ].map((ref, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs text-xs text-slate-600 flex items-start space-x-3"
            >
              <span className="font-mono text-slate-400 font-bold shrink-0">[{idx + 1}]</span>
              <div>
                <p className="font-bold text-slate-900">{ref.title}</p>
                <p className="text-slate-600 mt-0.5">{ref.authors}</p>
                <p className="text-slate-400 font-mono mt-0.5">{ref.conference}, {ref.year}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BibTeX Citation Box */}
      <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-slate-700 uppercase">
            BibTeX Citation Reference
          </span>
          <button
            onClick={copyBibtex}
            className="flex items-center space-x-1 text-xs font-mono text-indigo-600 hover:text-indigo-700 font-semibold cursor-pointer"
          >
            {copiedBibtex ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedBibtex ? "Copied" : "Copy BibTeX"}</span>
          </button>
        </div>
        <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-300 overflow-x-auto shadow-inner">
          {bibtexCitation}
        </pre>
      </div>
    </div>
  );
};
