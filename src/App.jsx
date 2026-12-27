import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import CommuterPlanner from './components/CommuterPlanner';
import CityDashboard from './components/CityDashboard';
import ProjectInsights from './components/ProjectInsights';
import { Sparkles } from 'lucide-react';
import { AHMEDABAD_HEAT_ADVISORY } from './data/ahmedabadData';
import {
  loadSavedScenarios,
  persistSavedScenarios,
  getComputedHotspots
} from './utils/scenarios';
import { fetchAhmedabadLiveClimate } from './utils/liveClimate';

export default function App() {
  const [activeTab, setActiveTab] = useState('commuter'); // 'commuter' | 'dashboard' | 'insights'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shared persisted simulator scenarios across Dashboard & Insights
  const [savedScenarios, setSavedScenarios] = useState(() => loadSavedScenarios());

  // Live climate state with automatic fallback to AHMEDABAD_HEAT_ADVISORY
  const [climateData, setClimateData] = useState(() => ({
    ...AHMEDABAD_HEAT_ADVISORY,
    isLive: false
  }));

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    fetchAhmedabadLiveClimate(controller.signal)
      .then(live => {
        clearTimeout(timeoutId);
        setClimateData(live);
      })
      .catch(() => {
        clearTimeout(timeoutId);
      });

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const computedHotspots = useMemo(
    () => getComputedHotspots(savedScenarios),
    [savedScenarios]
  );

  const handleSaveScenario = (hotspotId, scenarioData) => {
    const updated = { ...savedScenarios, [hotspotId]: scenarioData };
    setSavedScenarios(updated);
    persistSavedScenarios(updated);
  };

  const handleRemoveScenario = (hotspotId) => {
    const updated = { ...savedScenarios };
    delete updated[hotspotId];
    setSavedScenarios(updated);
    persistSavedScenarios(updated);
  };

  const handleResetAllScenarios = () => {
    setSavedScenarios({});
    persistSavedScenarios({});
  };

  const scenariosAppliedCount = Object.keys(savedScenarios).length;

  return (
    <div className="min-h-screen bg-warm-50 text-charcoal-900 flex flex-col lg:flex-row antialiased">
      
      {/* Persistent Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        climateData={climateData}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header / App Announcement Bar (Desktop) */}
        <header className="hidden lg:flex items-center justify-between px-8 py-3.5 bg-white border-b border-warm-300 no-print">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-charcoal-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Ahmedabad GMRC Network Online</span>
              <span className="text-charcoal-300">•</span>
              <span className="text-charcoal-500">Station Nodes: Old High Court, Kalupur, Thaltej, Vastral Gam</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-warm-100 text-charcoal-700 text-xs px-3 py-1 rounded-full border border-warm-200 flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-forest-700" />
              <span>Offline-Resilient Schematic Engine Enabled</span>
            </div>
            <div className="text-[11px] font-mono text-charcoal-500 bg-warm-50 px-2 py-0.5 rounded border border-warm-200">
              Metro Hacks PS-11
            </div>
          </div>
        </header>

        {/* Dynamic Section Container */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'commuter' && <CommuterPlanner climateData={climateData} />}
          {activeTab === 'dashboard' && (
            <CityDashboard
              computedHotspots={computedHotspots}
              savedScenarios={savedScenarios}
              onSaveScenario={handleSaveScenario}
              onRemoveScenario={handleRemoveScenario}
              onResetAllScenarios={handleResetAllScenarios}
            />
          )}
          {activeTab === 'insights' && (
            <ProjectInsights
              computedHotspots={computedHotspots}
              scenariosAppliedCount={scenariosAppliedCount}
            />
          )}
        </div>

        {/* Global Footer */}
        <footer className="px-6 py-4 bg-white border-t border-warm-300 text-center text-xs text-charcoal-500 no-print flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-forest-900">ShadeRoute</span>
            <span>— Beat the Heat | Ahmedabad Metro Last-Mile Walking Planner</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-charcoal-400">
            <span>{climateData.isLive ? 'Live Open-Meteo Weather' : 'Illustrative Climate Fallback'}</span>
            <span>•</span>
            <span>Offline-Capable Scoring</span>
            <span>•</span>
            <span>Local Scenario Persistence</span>
          </div>
        </footer>

      </main>

    </div>
  );
}
