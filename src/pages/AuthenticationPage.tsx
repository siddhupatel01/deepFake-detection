import React, { useState } from "react";
import { 
  Award, 
  ShieldCheck, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  FileCode, 
  Download, 
  Printer, 
  Copy, 
  Check, 
  QrCode,
  Hash
} from "lucide-react";
import { MediaCertificate } from "../types";
import { verifyCertificateToken } from "../services/api";

export const AuthenticationPage: React.FC = () => {
  const [certIdInput, setCertIdInput] = useState<string>("CERT-AUTH-9F8382B104");
  const [mediaHashInput, setMediaHashInput] = useState<string>(
    "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  );
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verificationResult, setVerificationResult] = useState<{
    is_valid: boolean;
    message: string;
    certificate?: MediaCertificate;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // File hash calculator
  const handleFileForHash = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const buffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
      setMediaHashInput(hashHex);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certIdInput || !mediaHashInput) return;

    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const resp = await verifyCertificateToken(certIdInput.trim(), mediaHashInput.trim());
      setVerificationResult(resp);
    } catch (err: any) {
      setVerificationResult({
        is_valid: false,
        message: "Failed to connect to verification ledger.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-3">
          <Award className="w-8 h-8 text-indigo-600" />
          <span>Digital Media Authentication & Provenance</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-3xl">
          Tamper-evident cryptographic verification ledger. Validate SHA-256 media fingerprints against
          authoritative forensic certificates to ensure content has not been altered or synthesized.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Verification Query Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-200">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Verify Authenticity Certificate
              </h3>
            </div>

            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Certificate Identifier (ID)
                </label>
                <input
                  type="text"
                  value={certIdInput}
                  onChange={(e) => setCertIdInput(e.target.value)}
                  placeholder="e.g. CERT-AUTH-9F8382B104"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors shadow-2xs"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-700">
                    Media SHA-256 Hash
                  </label>
                  <label className="text-[11px] text-indigo-600 hover:text-indigo-700 cursor-pointer font-semibold">
                    Calculate from File
                    <input
                      type="file"
                      onChange={handleFileForHash}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows={3}
                  value={mediaHashInput}
                  onChange={(e) => setMediaHashInput(e.target.value)}
                  placeholder="Paste 64-character SHA-256 hexadecimal hash"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-colors resize-none break-all shadow-2xs"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className={`w-full py-2.5 rounded-lg font-semibold text-xs flex items-center justify-center space-x-2 transition-all shadow-xs cursor-pointer ${
                  isVerifying
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white"
                }`}
              >
                {isVerifying ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    <span>Querying Verification Node...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    <span>Validate Cryptographic Proof</span>
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                How Provenance Verification Works:
              </span>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside leading-relaxed">
                <li>Every certified scan generates a unique cryptographic SHA-384 signature.</li>
                <li>Modifying even 1 pixel alters the media's SHA-256 fingerprint completely.</li>
                <li>Matching hashes confirm absolute pixel-level integrity and source authenticity.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Certificate Display & Ledger Status (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {!verificationResult ? (
            <div className="h-full min-h-[380px] rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col items-center justify-center p-8 text-center space-y-3 text-slate-500">
              <Award className="w-12 h-12 text-slate-300" />
              <h3 className="text-base font-semibold text-slate-800">Ready for Verification</h3>
              <p className="text-xs max-w-sm text-slate-500">
                Submit a Certificate ID and Media Hash on the left or use the prefilled sample to verify authentic provenance.
              </p>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Verification Status Banner */}
              <div
                className={`p-4 rounded-xl border flex items-start space-x-3.5 shadow-xs ${
                  verificationResult.is_valid
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-900"
                }`}
              >
                {verificationResult.is_valid ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="text-sm font-bold">
                    {verificationResult.is_valid
                      ? "Certificate Verified: Authentic Media Provenance Confirmed"
                      : "Verification Failed: Hash Mismatch / Invalid Certificate"}
                  </h4>
                  <p className="text-xs mt-0.5 opacity-90">{verificationResult.message}</p>
                </div>
              </div>

              {/* Certificate Visual Presentation Card */}
              {verificationResult.certificate && (
                <div className="p-8 rounded-2xl bg-white border-2 border-indigo-200 relative overflow-hidden shadow-sm space-y-6">
                  {/* Decorative Security Seal Stamp */}
                  <div className="flex items-center justify-between border-b border-slate-200 pb-5">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                        <Award className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 tracking-tight">
                          Digital Media Authenticity Certificate
                        </h3>
                        <p className="text-[11px] text-slate-500 font-mono">
                          Issued by {verificationResult.certificate.issuer}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-2xs">
                        {verificationResult.certificate.verdict}
                      </span>
                    </div>
                  </div>

                  {/* Certificate Fields Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block text-[11px]">Certificate ID:</span>
                      <span className="text-slate-900 font-bold">{verificationResult.certificate.certificate_id}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 block text-[11px]">Scan Reference:</span>
                      <span className="text-slate-900 font-bold">{verificationResult.certificate.scan_id}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 sm:col-span-2">
                      <span className="text-slate-500 block text-[11px] mb-1">Target Media SHA-256 Hash:</span>
                      <span className="text-indigo-700 font-medium break-all">{verificationResult.certificate.media_sha256}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 sm:col-span-2">
                      <span className="text-slate-500 block text-[11px] mb-1">Tamper-Evident Cryptographic Signature:</span>
                      <span className="text-slate-700 break-all text-[11px]">
                        {verificationResult.certificate.digital_signature}
                      </span>
                    </div>
                  </div>

                  {/* Certificate Footer */}
                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
                    <span>Timestamp: {new Date(verificationResult.certificate.issued_at).toUTCString()}</span>
                    <button
                      onClick={() => window.print()}
                      className="flex items-center space-x-1.5 text-slate-700 hover:text-indigo-600 font-sans font-medium transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Certificate</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
