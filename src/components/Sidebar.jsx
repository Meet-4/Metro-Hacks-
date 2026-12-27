import React from 'react';
import { 
  Navigation, 
  BarChart3, 
  Lightbulb, 
  Sun, 
  Leaf, 
  Train,
  Menu,
  X
} from 'lucide-react';

import { AHMEDABAD_HEAT_ADVISORY } from '../data/ahmedabadData';

export default function Sidebar({
  activeTab,
  setActiveTab,
  mobileMenuOpen,
  setMobileMenuOpen,
  climateData = AHMEDABAD_HEAT_ADVISORY
}) {
  const navItems = [
    {
      id: 'commuter',
      label: 'Commuter Planner',
      badge: 'Section A',
      icon: Navigation,
      description: 'Heat-aware route choice'
    },
    {
      id: 'dashboard',
      label: 'City Heat & Shade Dashboard',
      badge: 'Section B',
      icon: BarChart3,
      description: 'Hotspots & investment sim'
    },
    {
      id: 'insights',
      label: 'Project Insights',
      badge: 'Section C',
      icon: Lightbulb,
      description: 'Spotlight, CSV & printable'
    }
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <div className="lg:hidden bg-white/95 backdrop-blur-md border-b border-warm-300 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-forest-800 text-white flex items-center justify-center shadow-subtle">
            <Leaf className="w-4 h-4 text-emerald-300" />
          </div>
          <div>
            <h1 className="text-base font-black text-forest-900 tracking-tight leading-none">
              ShadeRoute
            </h1>
            <p className="text-[10px] text-charcoal-500 font-medium">
              Walk cooler. Travel smarter.
            </p>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-warm-100 text-charcoal-700 hover:bg-warm-200 transition"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-warm-300 px-4 py-4 space-y-2 sticky top-[57px] z-40 shadow-elevation">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left p-3 rounded-xl flex items-center gap-3 transition ${
                  isActive
                    ? 'bg-forest-800 text-white shadow-subtle'
                    : 'text-charcoal-700 hover:bg-warm-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-300' : 'text-forest-700'}`} />
                <div className="flex-1">
                  <div className="text-xs font-bold">{item.label}</div>
                  <div className={`text-[10px] ${isActive ? 'text-emerald-100' : 'text-charcoal-500'}`}>
                    {item.description}
                  </div>
                </div>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                  isActive ? 'bg-forest-900 text-emerald-200' : 'bg-warm-200 text-charcoal-600'
                }`}>
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between w-72 bg-white border-r border-warm-300 min-h-screen p-5 sticky top-0 h-screen overflow-y-auto no-print">
        <div className="space-y-6">
          
          {/* Logo & Brand Header */}
          <div className="flex items-start gap-3 pb-4 border-b border-warm-200">
            <div className="w-10 h-10 rounded-2xl bg-forest-800 text-white flex items-center justify-center shadow-card flex-shrink-0">
              <Leaf className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-black text-forest-900 tracking-tight leading-none">
                  ShadeRoute
                </h1>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.2 rounded border border-emerald-300">
                  MVP
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-1">
                Walk cooler. Travel smarter.
              </p>
              <div className="text-[10px] text-forest-700 font-semibold mt-0.5 flex items-center gap-1">
                <Train className="w-3 h-3" />
                <span>Ahmedabad Metro PS-11</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider px-2 mb-2">
              Core Application Modules
            </div>
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl flex items-center gap-3 transition group ${
                    isActive
                      ? 'bg-forest-800 text-white shadow-card font-bold'
                      : 'text-charcoal-700 hover:bg-warm-100 font-medium'
                  }`}
                >
                  <div className={`p-2 rounded-lg transition ${
                    isActive ? 'bg-forest-900 text-emerald-300' : 'bg-warm-100 text-forest-700 group-hover:bg-white'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs truncate">{item.label}</div>
                    <div className={`text-[10px] truncate mt-0.5 ${
                      isActive ? 'text-emerald-100/80' : 'text-charcoal-400'
                    }`}>
                      {item.description}
                    </div>
                  </div>
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${
                    isActive ? 'bg-forest-900 text-emerald-200' : 'bg-warm-200 text-charcoal-600'
                  }`}>
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Real-Time Climate Context Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-warm-100 via-warm-50 to-warm-200/70 border border-warm-300/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-charcoal-800 flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-600" />
                Ahmedabad Climate
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                climateData.isLive
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : 'bg-amber-100 text-amber-800 border-amber-200'
              }`}>
                {climateData.isLive ? 'Live Weather' : 'Heatwave Sim'}
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="text-2xl font-black text-charcoal-900">{climateData.ambientTempC}°C</span>
                <span className="text-[11px] text-charcoal-500 ml-1">Ambient</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-red-600">{climateData.heatIndexC}°C</span>
                <span className="text-[10px] text-charcoal-500 block">Heat Index</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-charcoal-600 pt-1 border-t border-warm-300/60">
              <span>UV Index: <strong>{climateData.uvIndex}</strong></span>
              <span className="font-semibold text-amber-800">{climateData.uvLevel}</span>
            </div>

            <div className="text-[10px] text-charcoal-600 leading-tight">
              Est. asphalt peaks at <strong>{climateData.surfaceAsphaltTempC}°C</strong>. Tree-shaded routes cut thermal burden by ~38%.
            </div>
          </div>

        </div>

        {/* Footer / Hackathon Creds */}
        <div className="pt-4 border-t border-warm-200 space-y-2 text-[11px] text-charcoal-500">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-charcoal-700">Metro Hacks 2026</span>
            <span className="bg-forest-100 text-forest-800 px-1.5 py-0.2 rounded font-bold text-[10px]">
              PS-11
            </span>
          </div>
          <p className="text-[10px] leading-tight text-charcoal-400">
            Beat the Heat: Heat-Aware Urban Mobility & Planning for Ahmedabad.
          </p>
        </div>
      </aside>
    </>
  );
}
