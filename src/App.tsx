import React, { useState } from "react";
import { ActiveTab } from "./types";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { HomePage } from "./pages/HomePage";
import { ImageDetectionPage } from "./pages/ImageDetectionPage";
import { LiveDetectionPage } from "./pages/LiveDetectionPage";
import { AuthenticationPage } from "./pages/AuthenticationPage";
import { HistoryPage } from "./pages/HistoryPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ModelInfoPage } from "./pages/ModelInfoPage";
import { AboutPage } from "./pages/AboutPage";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white font-sans antialiased">
      {/* Navigation Header */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Page Content */}
      <main className="flex-1">
        {activeTab === "home" && <HomePage setActiveTab={setActiveTab} />}
        {activeTab === "detection" && (
          <ImageDetectionPage onCertificateCreated={() => setActiveTab("auth")} />
        )}
        {activeTab === "live" && <LiveDetectionPage />}
        {activeTab === "auth" && <AuthenticationPage />}
        {activeTab === "history" && <HistoryPage />}
        {activeTab === "dashboard" && <DashboardPage />}
        {activeTab === "model_info" && <ModelInfoPage />}
        {activeTab === "about" && <AboutPage />}
      </main>

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />
    </div>
  );
}
