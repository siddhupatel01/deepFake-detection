import React, { useEffect, useState } from "react";
import { 
  History as HistoryIcon, 
  Search, 
  Filter, 
  Trash2, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Eye, 
  RefreshCw,
  FileSpreadsheet,
  X
} from "lucide-react";
import { ScanHistoryItem, VerdictType } from "../types";
import { fetchScanHistory, deleteHistoryItem } from "../services/api";

export const HistoryPage: React.FC = () => {
  const [historyItems, setHistoryItems] = useState<ScanHistoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<ScanHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [filterVerdict, setFilterVerdict] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<ScanHistoryItem | null>(null);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const data = await fetchScanHistory(filterVerdict);
      setHistoryItems(data.items);
      setFilteredItems(data.items);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [filterVerdict]);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredItems(historyItems);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredItems(
        historyItems.filter(
          (item) =>
            item.filename.toLowerCase().includes(q) ||
            item.id.toLowerCase().includes(q) ||
            item.sha256_hash.toLowerCase().includes(q)
        )
      );
    }
  }, [searchQuery, historyItems]);

  const handleDelete = async (id: string) => {
    if (!confirm(`Delete scan log ${id}?`)) return;
    try {
      await deleteHistoryItem(id);
      setHistoryItems((prev) => prev.filter((i) => i.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
    } catch (e) {
      alert("Failed to delete item");
    }
  };

  const exportCSV = () => {
    if (historyItems.length === 0) return;
    const headers = ["Scan ID", "Filename", "Verdict", "Confidence", "Quality", "SHA-256", "Processing Time (ms)", "Created At"];
    const rows = historyItems.map((i) => [
      i.id,
      `"${i.filename}"`,
      i.verdict,
      `${i.confidence_score}%`,
      i.quality_score,
      i.sha256_hash,
      i.processing_time_ms,
      i.created_at,
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `forensic_scan_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getVerdictBadge = (verdict: VerdictType) => {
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
            <HistoryIcon className="w-8 h-8 text-indigo-600" />
            <span>Forensic Audit Log & History</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Searchable repository of all analyzed media assets, forensic anomaly records, and decision diagnostic reports.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadHistory}
            className="p-2 rounded-lg bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 shadow-xs transition-colors cursor-pointer"
            title="Refresh logs"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-indigo-600" : ""}`} />
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by filename, scan ID, or hash..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-600 transition-colors"
          />
        </div>

        {/* Verdict Filter Tabs */}
        <div className="flex items-center space-x-1 w-full sm:w-auto overflow-x-auto">
          {["ALL", "REAL", "DEEPFAKE", "UNCERTAIN"].map((v) => (
            <button
              key={v}
              onClick={() => setFilterVerdict(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer ${
                filterVerdict === v
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase font-mono text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Scan ID & File</th>
                <th className="px-6 py-3.5 font-semibold">Verdict</th>
                <th className="px-6 py-3.5 font-semibold">Confidence</th>
                <th className="px-6 py-3.5 font-semibold">Quality</th>
                <th className="px-6 py-3.5 font-semibold">Forensic Anomaly Index</th>
                <th className="px-6 py-3.5 font-semibold">Timestamp</th>
                <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    No scan records match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 font-sans">{item.filename}</div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">{item.id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase border ${getVerdictBadge(
                          item.verdict
                        )}`}
                      >
                        {item.verdict}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-900 font-bold">
                      {item.confidence_score}%
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {item.quality_score}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full ${
                              item.verdict === "DEEPFAKE"
                                ? "bg-rose-500"
                                : item.verdict === "REAL"
                                ? "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                            style={{ width: `${item.ela_anomaly_score || 20}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-500">
                          ELA {item.ela_anomaly_score?.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-[11px]">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setSelectedItem(item)}
                          className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-indigo-600 border border-slate-200 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 hover:text-rose-600 text-slate-400 border border-slate-200 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-mono text-slate-500">{selectedItem.id}</span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">{selectedItem.filename}</h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs font-mono">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Verdict</span>
                <span
                  className={`inline-block px-2 py-0.5 mt-1 rounded font-bold text-xs border ${getVerdictBadge(
                    selectedItem.verdict
                  )}`}
                >
                  {selectedItem.verdict}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Confidence</span>
                <span className="text-slate-900 font-bold text-base block mt-0.5">{selectedItem.confidence_score}%</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Quality</span>
                <span className="text-slate-900 font-bold text-base block mt-0.5">{selectedItem.quality_score}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Latency</span>
                <span className="text-slate-900 font-bold text-base block mt-0.5">{selectedItem.processing_time_ms.toFixed(0)} ms</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Cryptographic SHA-256 Media Fingerprint:
              </span>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-indigo-700 font-medium break-all">
                {selectedItem.sha256_hash}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Decision Fusion Diagnostic:
              </span>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-line leading-relaxed">
                {selectedItem.decision_reasoning}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-200">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
