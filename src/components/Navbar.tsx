import React, { useEffect, useState } from "react";
import { 
  ShieldCheck, 
  Scan, 
  Video, 
  Award, 
  History, 
  LayoutDashboard, 
  Cpu, 
  Info, 
  Activity,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { ActiveTab, HealthStatus } from "../types";
import { fetchHealth } from "../services/api";

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [isHealthy, setIsHealthy] = useState<boolean>(true);

  useEffect(() => {
    fetchHealth()
      .then((data) => {
        setHealth(data);
        setIsHealthy(data.status === "healthy");
      })
      .catch(() => {
        setIsHealthy(false);
      });

    const interval = setInterval(() => {
      fetchHealth()
        .then((data) => {
          setHealth(data);
          setIsHealthy(data.status === "healthy");
        })
        .catch(() => setIsHealthy(false));
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: "home" as ActiveTab, label: "Home", icon: Activity },
    { id: "detection" as ActiveTab, label: "Image Detection", icon: Scan },
    { id: "live" as ActiveTab, label: "Live Detection", icon: Video },
    { id: "auth" as ActiveTab, label: "Authentication", icon: Award },
    { id: "history" as ActiveTab, label: "History", icon: History },
    { id: "dashboard" as ActiveTab, label: "Dashboard", icon: LayoutDashboard },
    { id: "model_info" as ActiveTab, label: "Model Info", icon: Cpu },
    { id: "about" as ActiveTab, label: "About", icon: Info },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 border-b border-slate-200 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div 
            id="nav-logo-btn"
            onClick={() => setActiveTab("home")}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-xs group-hover:bg-indigo-700 transition-colors">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-900 text-base tracking-tight">
                  ForensicMedia AI
                </span>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  Academic v1.0
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Deepfake Detection & Media Authentication
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-200/60 font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Status Badge */}
          <div className="flex items-center space-x-3">
            <div 
              id="system-health-pill"
              className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-100/90 border border-slate-200 text-xs font-mono text-slate-700"
              title={health ? `FastAPI Gateway Online | ${health.version}` : "Checking API status..."}
            >
              <div className={`w-2 h-2 rounded-full ${isHealthy ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
              <span className="hidden sm:inline text-slate-700 font-sans font-medium">
                {isHealthy ? "System Ready" : "API Offline"}
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-indigo-600 font-medium">3-Class AI</span>
            </div>

            <button
              id="quick-analyze-btn"
              onClick={() => setActiveTab("detection")}
              className="hidden sm:inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs transition-colors shadow-xs"
            >
              <Scan className="w-3.5 h-3.5" />
              <span>Analyze Media</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Scroll */}
        <div className="lg:hidden flex items-center space-x-1 overflow-x-auto py-2 border-t border-slate-200 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
