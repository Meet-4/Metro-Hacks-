import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  Flame, 
  Trees, 
  Building2, 
  Users, 
  Sliders, 
  RotateCcw, 
  Save, 
  Search, 
  ArrowUpDown, 
  Sparkles, 
  Tent,
  TrendingDown,
  Info
} from 'lucide-react';
import MapViewer from './MapViewer';
import { INITIAL_HOTSPOTS, AHMEDABAD_METRO_STATIONS } from '../data/ahmedabadData';
import { calculateProjectedScenario } from '../utils/heatCalculations';
import {
  getComputedHotspots,
  getDefaultInterventionKey,
  getInterventionDefaultBoost
} from '../utils/scenarios';

export default function CityDashboard({
  computedHotspots: propHotspots,
  savedScenarios = {},
  onSaveScenario,
  onRemoveScenario,
  onResetAllScenarios
}) {
  const computedHotspots = useMemo(
    () => propHotspots || getComputedHotspots(savedScenarios),
    [propHotspots, savedScenarios]
  );

  // Hotspot selection for simulator
  const initialHotspot = INITIAL_HOTSPOTS[0];
  const initialIntervention = getDefaultInterventionKey(initialHotspot);
  const [selectedHotspotId, setSelectedHotspotId] = useState(initialHotspot.id);

  // Simulator controls initialized from first hotspot's defaults
  const [proposedIntervention, setProposedIntervention] = useState(initialIntervention);
  const [customBudget, setCustomBudget] = useState(initialHotspot.defaultBudgetEstimate || 450000);
  const [customShadeBoost, setCustomShadeBoost] = useState(
    getInterventionDefaultBoost(initialIntervention)
  );

  // Filters state
  const [filterStation, setFilterStation] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL'); // 'ALL' | 'High' | 'Medium' | 'Low'
  const [filterIntervention, setFilterIntervention] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('priorityScore');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSelectHotspot = (hotspotId) => {
    setSelectedHotspotId(hotspotId);
    const existing = savedScenarios[hotspotId];
    if (existing) {
      setProposedIntervention(existing.proposedIntervention);
      setCustomBudget(existing.budgetAmount);
      setCustomShadeBoost(existing.shadeBoost);
      return;
    }
    const raw = INITIAL_HOTSPOTS.find(h => h.id === hotspotId);
    if (raw) {
      const defIntervention = getDefaultInterventionKey(raw);
      setProposedIntervention(defIntervention);
      setCustomBudget(raw.defaultBudgetEstimate || 450000);
      setCustomShadeBoost(getInterventionDefaultBoost(defIntervention));
    }
  };

  // Active Hotspot selected for Simulator
  const activeHotspot = useMemo(() => {
    return computedHotspots.find(h => h.id === selectedHotspotId) || computedHotspots[0];
  }, [computedHotspots, selectedHotspotId]);

  const supportedInterventions = activeHotspot?.interventionsSupported || ['trees', 'shelter', 'both'];

  // Real-time live projection preview for active simulator slider inputs
  const liveProjection = useMemo(() => {
    if (!activeHotspot) return null;
    const rawBaseline = INITIAL_HOTSPOTS.find(h => h.id === activeHotspot.id) || activeHotspot;
    return calculateProjectedScenario(
      rawBaseline, 
      proposedIntervention, 
      customBudget, 
      customShadeBoost
    );
  }, [activeHotspot, proposedIntervention, customBudget, customShadeBoost]);

  // Handlers for simulator actions
  const handleApplyScenario = () => {
    if (!activeHotspot || !liveProjection || !onSaveScenario) return;
    onSaveScenario(activeHotspot.id, {
      proposedIntervention,
      budgetAmount: customBudget,
      shadeBoost: customShadeBoost,
      projectedShadePercentage: liveProjection.projectedShadePercentage,
      projectedExposedDistance: liveProjection.projectedExposedDistance,
      avoidedExposedMeters: liveProjection.avoidedExposedMeters,
      scoreReduction: liveProjection.scoreReduction,
      timestamp: new Date().toISOString()
    });
  };

  // Filter & sort the computed hotspots
  const filteredHotspots = useMemo(() => {
    return computedHotspots.filter(hs => {
      if (filterStation !== 'ALL' && hs.metroStationId !== filterStation) return false;
      if (filterPriority !== 'ALL') {
        if (filterPriority === 'High' && hs.priorityScore < 75) return false;
        if (filterPriority === 'Medium' && (hs.priorityScore < 55 || hs.priorityScore >= 75)) return false;
        if (filterPriority === 'Low' && hs.priorityScore >= 55) return false;
      }
      if (filterIntervention !== 'ALL') {
        if (!hs.recommendedIntervention.toLowerCase().includes(filterIntervention.toLowerCase())) return false;
      }
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesName = hs.name.toLowerCase().includes(query);
        const matchesStation = hs.metroStationName.toLowerCase().includes(query);
        if (!matchesName && !matchesStation) return false;
      }
      return true;
    }).sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? (valA - valB) : (valB - valA);
    });
  }, [computedHotspots, filterStation, filterPriority, filterIntervention, searchQuery, sortField, sortAsc]);

  // Aggregate KPI summary metrics
  const kpis = useMemo(() => {
    const totalAssessed = computedHotspots.length;
    const highPriorityCount = computedHotspots.filter(h => h.priorityScore >= 75).length;
    const totalExposedMeters = computedHotspots.reduce((acc, h) => acc + (h.exposedDistance || 0), 0);
    const totalPedestriansAffected = computedHotspots.reduce(
      (acc, h) => acc + (h.expectedExpectedPedestriansDaily || 12000), 
      0
    );
    const recommendedInvestments = computedHotspots.filter(h => h.priorityScore >= 60).length;
    const scenariosAppliedCount = Object.keys(savedScenarios).length;

    return {
      totalAssessed,
      highPriorityCount,
      totalExposedMeters,
      totalPedestriansAffected,
      recommendedInvestments,
      scenariosAppliedCount
    };
  }, [computedHotspots, savedScenarios]);

  return (
    <div className="space-y-6">
      {/* Top Banner: Module Context & Status */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-warm-300 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-forest-100 text-forest-800 text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-forest-200">
              Module B • Urban Planning
            </span>
            <span className="bg-charcoal-100 text-charcoal-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-charcoal-200">
              Ahmedabad Municipal Corporation Feeder Assessment
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-charcoal-900 tracking-tight">
            City Heat & Shade Infrastructure Dashboard
          </h2>
          <p className="text-sm text-charcoal-600 mt-1">
            Prioritizing pedestrian tree canopies and tension shade shelters using transparent multi-criteria climate scoring.
          </p>
        </div>

        {kpis.scenariosAppliedCount > 0 && (
          <div className="flex items-center gap-2 bg-forest-50 border border-forest-200 px-3.5 py-2 rounded-xl text-xs font-semibold text-forest-900">
            <Sparkles className="w-4 h-4 text-forest-700" />
            <span>{kpis.scenariosAppliedCount} Active Simulator Scenarios</span>
            <button
              onClick={onResetAllScenarios}
              className="ml-2 text-charcoal-500 hover:text-red-700 underline text-[11px]"
            >
              Reset Baseline
            </button>
          </div>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white rounded-2xl p-4 md:p-5 border border-warm-300 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-charcoal-500">
            <span className="text-xs font-bold uppercase tracking-wider">Assessed Locations</span>
            <Building2 className="w-4 h-4 text-forest-700" />
          </div>
          <div className="mt-3">
            <div className="text-2xl md:text-3xl font-extrabold text-charcoal-900">
              {kpis.totalAssessed}
            </div>
            <div className="text-[11px] text-charcoal-500 mt-0.5">
              Across 5 metro corridor nodes
            </div>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white rounded-2xl p-4 md:p-5 border border-warm-300 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-red-600">
            <span className="text-xs font-bold uppercase tracking-wider">High-Priority Hotspots</span>
            <Flame className="w-4 h-4 text-red-500" />
          </div>
          <div className="mt-3">
            <div className="text-2xl md:text-3xl font-extrabold text-red-600">
              {kpis.highPriorityCount}
            </div>
            <div className="text-[11px] text-charcoal-500 mt-0.5">
              Score ≥ 75 (Severe unshaded heat)
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white rounded-2xl p-4 md:p-5 border border-warm-300 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs font-bold uppercase tracking-wider">Affected Pedestrians</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-3">
            <div className="text-2xl md:text-3xl font-extrabold text-charcoal-900">
              {(kpis.totalPedestriansAffected / 1000).toFixed(1)}k
            </div>
            <div className="text-[11px] text-charcoal-500 mt-0.5">
              Estimated daily transit walkers
            </div>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white rounded-2xl p-4 md:p-5 border border-warm-300 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-forest-700">
            <span className="text-xs font-bold uppercase tracking-wider">Shade Candidates</span>
            <Trees className="w-4 h-4 text-forest-700" />
          </div>
          <div className="mt-3">
            <div className="text-2xl md:text-3xl font-extrabold text-forest-800">
              {kpis.recommendedInvestments}
            </div>
            <div className="text-[11px] text-charcoal-500 mt-0.5">
              High ROI intervention zones
            </div>
          </div>
        </div>
      </div>

      {/* City Hotspots Map + Investment Simulator Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Map of Hotspots (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-charcoal-900 uppercase tracking-wider flex items-center gap-2">
              <Flame className="w-4 h-4 text-red-500" />
              Ahmedabad Metro Pedestrian Heat Vulnerability Map
            </h3>
            <span className="text-xs text-charcoal-500">
              Click pin to inspect hotspot
            </span>
          </div>

          <div className="h-[460px] md:h-[500px]">
            <MapViewer
              center={[23.0371, 72.5714]}
              zoom={13}
              stations={AHMEDABAD_METRO_STATIONS}
              hotspots={computedHotspots}
              selectedHotspotId={selectedHotspotId}
              onSelectHotspot={handleSelectHotspot}
              viewMode="dashboard"
            />
          </div>
        </div>

        {/* Section 8: Investment Simulator Card (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 md:p-6 border border-warm-300 shadow-card flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-warm-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-forest-800 text-white flex items-center justify-center">
                  <Sliders className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal-900">
                    What-If Investment Simulator
                  </h3>
                  <p className="text-[11px] text-charcoal-500">
                    Simulate tree canopy & cool shelter interventions
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono bg-warm-100 text-charcoal-700 px-2 py-0.5 rounded border border-warm-200">
                Section 8
              </span>
            </div>

            {/* Hotspot Selector Dropdown */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-charcoal-700 mb-1.5">
                Target Hotspot Location
              </label>
              <select
                value={selectedHotspotId}
                onChange={(e) => handleSelectHotspot(e.target.value)}
                className="w-full bg-warm-50 border border-warm-300 text-charcoal-900 text-xs font-medium rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-forest-600 transition"
              >
                {INITIAL_HOTSPOTS.map(hs => (
                  <option key={hs.id} value={hs.id}>
                    {hs.name} ({hs.metroStationName})
                  </option>
                ))}
              </select>
            </div>

            {/* Baseline vs Current State Pill */}
            <div className="mt-3 p-3 bg-warm-100/70 rounded-xl border border-warm-200/90 text-xs grid grid-cols-3 gap-2 text-center">
              <div>
                <span className="text-[10px] text-charcoal-500 uppercase block">Baseline Shade</span>
                <strong className="text-xs text-charcoal-900">{activeHotspot.shadePercentage}%</strong>
              </div>
              <div>
                <span className="text-[10px] text-charcoal-500 uppercase block">Segment Length</span>
                <strong className="text-xs text-charcoal-900">{activeHotspot.segmentLength}m</strong>
              </div>
              <div>
                <span className="text-[10px] text-charcoal-500 uppercase block">Priority Score</span>
                <strong className={`text-xs ${activeHotspot.priorityScore >= 75 ? 'text-red-600' : 'text-amber-600'}`}>
                  {activeHotspot.priorityScore}
                </strong>
              </div>
            </div>

            {/* Intervention Type Buttons */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-charcoal-700 mb-1.5">
                Proposed Infrastructure Intervention
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={!supportedInterventions.includes('trees')}
                  onClick={() => {
                    setProposedIntervention('trees');
                    setCustomShadeBoost(35);
                  }}
                  className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                    !supportedInterventions.includes('trees')
                      ? 'bg-warm-100 border-warm-200 text-charcoal-400 opacity-50 cursor-not-allowed'
                      : proposedIntervention === 'trees'
                      ? 'bg-forest-50 border-forest-600 text-forest-900 font-bold'
                      : 'bg-warm-50 border-warm-200 text-charcoal-700 hover:bg-white'
                  }`}
                  title={
                    supportedInterventions.includes('trees')
                      ? 'Native Neem/Peepal tree canopy'
                      : 'Street geometry too narrow for roadside tree pits'
                  }
                >
                  <Trees className="w-4 h-4 text-forest-700" />
                  <span className="text-[11px]">Tree Canopy</span>
                </button>

                <button
                  type="button"
                  disabled={!supportedInterventions.includes('shelter')}
                  onClick={() => {
                    setProposedIntervention('shelter');
                    setCustomShadeBoost(45);
                  }}
                  className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                    !supportedInterventions.includes('shelter')
                      ? 'bg-warm-100 border-warm-200 text-charcoal-400 opacity-50 cursor-not-allowed'
                      : proposedIntervention === 'shelter'
                      ? 'bg-forest-50 border-forest-600 text-forest-900 font-bold'
                      : 'bg-warm-50 border-warm-200 text-charcoal-700 hover:bg-white'
                  }`}
                >
                  <Tent className="w-4 h-4 text-forest-700" />
                  <span className="text-[11px]">Shade Canopy</span>
                </button>

                <button
                  type="button"
                  disabled={!supportedInterventions.includes('both')}
                  onClick={() => {
                    setProposedIntervention('both');
                    setCustomShadeBoost(60);
                  }}
                  className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                    !supportedInterventions.includes('both')
                      ? 'bg-warm-100 border-warm-200 text-charcoal-400 opacity-50 cursor-not-allowed'
                      : proposedIntervention === 'both'
                      ? 'bg-forest-50 border-forest-600 text-forest-900 font-bold'
                      : 'bg-warm-50 border-warm-200 text-charcoal-700 hover:bg-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-forest-700" />
                  <span className="text-[11px]">Both (Hybrid)</span>
                </button>
              </div>
              {!supportedInterventions.includes('trees') && (
                <p className="text-[10px] text-amber-700 mt-1">
                  Tree pits unavailable on narrow heritage carriageway; canopy/hybrid recommended.
                </p>
              )}
            </div>

            {/* Slider 1: Estimated Shade Improvement (%) */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-semibold text-charcoal-700 mb-1">
                <span>Estimated Shade Improvement:</span>
                <span className="font-extrabold text-forest-800 text-sm">+{customShadeBoost}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="75"
                step="5"
                value={customShadeBoost}
                onChange={(e) => setCustomShadeBoost(Number(e.target.value))}
                className="w-full accent-forest-700 cursor-pointer h-2 bg-warm-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-charcoal-500 mt-0.5">
                <span>+10% (Sparse)</span>
                <span>+45% (Substantial)</span>
                <span>+75% (Dense arcade)</span>
              </div>
            </div>

            {/* Slider 2: Illustrative Investment Budget (INR) */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-semibold text-charcoal-700 mb-1">
                <span>Illustrative Budget Allocation:</span>
                <span className="font-mono font-bold text-charcoal-900">
                  ₹{(customBudget / 1000).toLocaleString()}k
                </span>
              </div>
              <input
                type="range"
                min="100000"
                max="1200000"
                step="25000"
                value={customBudget}
                onChange={(e) => setCustomBudget(Number(e.target.value))}
                className="w-full accent-forest-700 cursor-pointer h-2 bg-warm-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-charcoal-500 mt-0.5">
                <span>₹100k</span>
                <span>₹600k</span>
                <span>₹1,200k</span>
              </div>
            </div>

            {/* Projected Impact Callout Box */}
            {liveProjection && (
              <div className="mt-5 p-4 rounded-xl bg-gradient-to-br from-forest-50 to-warm-100 border border-forest-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-forest-800 uppercase tracking-wider flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5 text-forest-700" />
                    Projected Scenario Outcomes
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium border border-amber-200">
                    Illustrative Model
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="bg-white/80 p-2 rounded-lg border border-forest-100">
                    <div className="text-[10px] text-charcoal-500">Projected Shade</div>
                    <div className="text-sm font-extrabold text-forest-800">
                      {liveProjection.projectedShadePercentage}%
                    </div>
                  </div>

                  <div className="bg-white/80 p-2 rounded-lg border border-forest-100">
                    <div className="text-[10px] text-charcoal-500">Exposed Sun Reduced</div>
                    <div className="text-sm font-extrabold text-forest-800">
                      -{liveProjection.avoidedExposedMeters}m
                    </div>
                  </div>

                  <div className="bg-white/80 p-2 rounded-lg border border-forest-100">
                    <div className="text-[10px] text-charcoal-500">New Score</div>
                    <div className="text-sm font-extrabold text-charcoal-800">
                      {liveProjection.projectedPriorityScore}
                      <span className="text-[10px] text-forest-700 ml-1">
                        (-{liveProjection.scoreReduction})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-charcoal-600 italic pt-1">
                  *Calculations reflect transparent scoring model. Projections persist in browser LocalStorage.
                </div>
              </div>
            )}
          </div>

          {/* Simulator Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleApplyScenario}
              className="flex-1 bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-subtle flex items-center justify-center gap-2 transition"
            >
              <Save className="w-4 h-4 text-emerald-300" />
              <span>Persist Scenario to Table</span>
            </button>

            {savedScenarios[activeHotspot.id] && onRemoveScenario && (
              <button
                onClick={() => onRemoveScenario(activeHotspot.id)}
                className="bg-warm-100 hover:bg-red-50 text-charcoal-700 hover:text-red-700 font-semibold text-xs py-2.5 px-3 rounded-xl border border-warm-300 transition"
                title="Revert this hotspot to baseline measured data"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Ranked Infrastructure Priority Table */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-warm-300 shadow-card space-y-4">
        
        {/* Table Header & Interactive Filter Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-charcoal-900 tracking-tight flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-forest-700" />
              Ranked Infrastructure Priority Table
            </h3>
            <p className="text-xs text-charcoal-600 mt-0.5">
              Transparent Scoring: Priority = 0.40(Exposure) + 0.30(Footfall) + 0.20(Vulnerability) + 0.10(Feasibility)
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search corridor or station..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-warm-50 border border-warm-300 rounded-xl text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-600 transition"
            />
          </div>
        </div>

        {/* Dropdown Filters Row */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
          {/* Station Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-charcoal-600">Station:</span>
            <select
              value={filterStation}
              onChange={(e) => setFilterStation(e.target.value)}
              className="bg-warm-50 border border-warm-300 rounded-lg px-2.5 py-1 text-charcoal-900 font-medium"
            >
              <option value="ALL">All Metro Stations</option>
              {AHMEDABAD_METRO_STATIONS.map(stn => (
                <option key={stn.id} value={stn.id}>{stn.name}</option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-charcoal-600">Priority Tier:</span>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="bg-warm-50 border border-warm-300 rounded-lg px-2.5 py-1 text-charcoal-900 font-medium"
            >
              <option value="ALL">All Tiers</option>
              <option value="High">High (≥ 75)</option>
              <option value="Medium">Medium (55 - 74)</option>
              <option value="Low">Low (&lt; 55)</option>
            </select>
          </div>

          {/* Intervention Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-charcoal-600">Intervention:</span>
            <select
              value={filterIntervention}
              onChange={(e) => setFilterIntervention(e.target.value)}
              className="bg-warm-50 border border-warm-300 rounded-lg px-2.5 py-1 text-charcoal-900 font-medium"
            >
              <option value="ALL">All Interventions</option>
              <option value="Tree">Tree Planting</option>
              <option value="Shelter">Shade Canopy / Shelter</option>
              <option value="Both">Both (Hybrid)</option>
            </select>
          </div>

          {(filterStation !== 'ALL' || filterPriority !== 'ALL' || filterIntervention !== 'ALL' || searchQuery !== '') && (
            <button
              onClick={() => {
                setFilterStation('ALL');
                setFilterPriority('ALL');
                setFilterIntervention('ALL');
                setSearchQuery('');
              }}
              className="text-forest-700 hover:text-forest-900 underline font-semibold ml-auto"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Data Table Container with Horizontal Scroll */}
        <div className="overflow-x-auto rounded-xl border border-warm-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-warm-100 text-charcoal-700 font-bold uppercase tracking-wider text-[11px] border-b border-warm-200">
                <th className="py-3 px-3.5">Rank & Location</th>
                <th className="py-3 px-3">Metro Station</th>
                <th 
                  className="py-3 px-2 cursor-pointer hover:bg-warm-200/60"
                  onClick={() => {
                    setSortField('segmentLength');
                    setSortAsc(!sortAsc);
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>Length</span>
                    <ArrowUpDown className="w-3 h-3 text-charcoal-400" />
                  </div>
                </th>
                <th 
                  className="py-3 px-2 cursor-pointer hover:bg-warm-200/60"
                  onClick={() => {
                    setSortField('shadePercentage');
                    setSortAsc(!sortAsc);
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>Shade %</span>
                    <ArrowUpDown className="w-3 h-3 text-charcoal-400" />
                  </div>
                </th>
                <th 
                  className="py-3 px-2 cursor-pointer hover:bg-warm-200/60"
                  onClick={() => {
                    setSortField('pedestrianFootfall');
                    setSortAsc(!sortAsc);
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>Footfall</span>
                    <ArrowUpDown className="w-3 h-3 text-charcoal-400" />
                  </div>
                </th>
                <th className="py-3 px-2">Vulnerability</th>
                <th className="py-3 px-2">Feasibility</th>
                <th className="py-3 px-3">Recommended Intervention</th>
                <th 
                  className="py-3 px-3 text-right cursor-pointer hover:bg-warm-200/60"
                  onClick={() => {
                    setSortField('priorityScore');
                    setSortAsc(!sortAsc);
                  }}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Priority Score</span>
                    <ArrowUpDown className="w-3 h-3 text-charcoal-400" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-200/80 bg-white">
              {filteredHotspots.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-charcoal-500">
                    No matching corridors found for the selected filters.
                  </td>
                </tr>
              ) : (
                filteredHotspots.map((hs, index) => {
                  const isSelected = selectedHotspotId === hs.id;
                  const isProjected = hs.isProjected;

                  return (
                    <tr
                      key={hs.id}
                      onClick={() => handleSelectHotspot(hs.id)}
                      className={`hover:bg-warm-50 cursor-pointer transition ${
                        isSelected ? 'bg-forest-50/50' : ''
                      }`}
                    >
                      {/* Name & Rank */}
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-warm-200 text-charcoal-700 font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                            {index + 1}
                          </span>
                          <div>
                            <div className="font-bold text-charcoal-900 flex items-center gap-1.5">
                              <span>{hs.name}</span>
                              {isProjected && (
                                <span className="bg-forest-100 text-forest-800 text-[9px] font-bold px-1.5 py-0.2 rounded border border-forest-300">
                                  Simulated
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-charcoal-500 truncate max-w-[220px]">
                              {hs.notes}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Metro Station */}
                      <td className="py-3 px-3 font-medium text-charcoal-700">
                        {hs.metroStationName}
                      </td>

                      {/* Length */}
                      <td className="py-3 px-2 font-mono text-charcoal-800">
                        {hs.segmentLength}m
                      </td>

                      {/* Shade % */}
                      <td className="py-3 px-2">
                        <span className={`font-bold font-mono ${
                          hs.shadePercentage < 20 ? 'text-red-600' : hs.shadePercentage < 40 ? 'text-amber-600' : 'text-emerald-700'
                        }`}>
                          {hs.shadePercentage}%
                        </span>
                        {isProjected && (
                          <div className="text-[9px] text-forest-700 font-semibold">
                            (was {INITIAL_HOTSPOTS.find(r => r.id === hs.id)?.shadePercentage}%)
                          </div>
                        )}
                      </td>

                      {/* Footfall */}
                      <td className="py-3 px-2 font-mono text-charcoal-800">
                        {hs.pedestrianFootfall} / 100
                      </td>

                      {/* Vulnerability */}
                      <td className="py-3 px-2 font-mono text-charcoal-800">
                        {hs.vulnerabilityScore} / 100
                      </td>

                      {/* Feasibility */}
                      <td className="py-3 px-2 font-mono text-charcoal-800">
                        {hs.feasibilityScore} / 100
                      </td>

                      {/* Recommended Intervention */}
                      <td className="py-3 px-3">
                        <span className="font-medium text-forest-900 bg-forest-50 px-2 py-0.5 rounded border border-forest-200 inline-block text-[11px]">
                          {hs.recommendedIntervention}
                        </span>
                      </td>

                      {/* Priority Score & Badge */}
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-lg border font-mono font-bold text-xs ${hs.badgeColor}`}>
                            {hs.priorityScore}
                          </span>
                        </div>
                        <div className="text-[10px] text-charcoal-500 mt-0.5">
                          {hs.priorityCategory}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Scoring Model Transparency Footer */}
        <div className="p-3 bg-warm-50 rounded-xl border border-warm-200 text-[11px] text-charcoal-600 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-forest-700 flex-shrink-0" />
            <span>
              <strong>Formula Weights:</strong> 40% Solar Exposure (100 - Shade) + 30% Pedestrian Density + 20% Vulnerability + 10% Engineering Feasibility.
            </span>
          </div>
          <span className="text-charcoal-500 font-mono">
            All variables normalized [0 - 100]
          </span>
        </div>

      </div>

    </div>
  );
}
