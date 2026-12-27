import React, { useMemo } from 'react';
import { 
  FileDown, 
  Printer, 
  Award, 
  AlertTriangle, 
  Tent, 
  Compass, 
  TrendingUp, 
  Info
} from 'lucide-react';
import { getComputedHotspots } from '../utils/scenarios';

export default function ProjectInsights({
  computedHotspots,
  scenariosAppliedCount = 0
}) {
  // Rank all hotspots (reflecting any simulated scenarios persisted from CityDashboard)
  const rankedHotspots = useMemo(() => {
    const source = computedHotspots || getComputedHotspots();
    return [...source].sort((a, b) => b.priorityScore - a.priorityScore);
  }, [computedHotspots]);

  // Top #1 Highest-Priority Hotspot
  const topHotspot = rankedHotspots[0];

  // CSV Export Function
  const handleExportCSV = () => {
    const headers = [
      'Rank',
      'Location Name',
      'Metro Station',
      'Segment Length (m)',
      'Baseline Shade (%)',
      'Exposed Distance (m)',
      'Pedestrian Footfall (0-100)',
      'Vulnerability Score (0-100)',
      'Feasibility Score (0-100)',
      'Priority Score',
      'Priority Tier',
      'Recommended Intervention',
      'Notes'
    ];

    const rows = rankedHotspots.map((hs, i) => [
      i + 1,
      `"${hs.name}"`,
      `"${hs.metroStationName}"`,
      hs.segmentLength,
      hs.shadePercentage,
      hs.exposedDistance,
      hs.pedestrianFootfall,
      hs.vulnerabilityScore,
      hs.feasibilityScore,
      hs.priorityScore,
      `"${hs.priorityCategory}"`,
      `"${hs.recommendedIntervention}"`,
      `"${hs.notes.replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ShadeRoute_Ahmedabad_Hotspots_Ranking_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger browser print
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Export Actions */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-warm-300 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-forest-100 text-forest-800 text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-forest-200">
              Module C • Executive Policy Insights
            </span>
            <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded-full border border-amber-200">
              {scenariosAppliedCount > 0
                ? `${scenariosAppliedCount} Simulated Scenario${scenariosAppliedCount > 1 ? 's' : ''} Active`
                : 'Baseline Ahmedabad Audit'}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-charcoal-900 tracking-tight">
            Urban Climate Action & Implementation Insights
          </h2>
          <p className="text-sm text-charcoal-600 mt-1">
            Strategic recommendations for Ahmedabad Municipal Corporation (AMC) & Gujarat Metro Rail Corporation (GMRC).
          </p>
        </div>

        {/* Action Buttons: CSV & Print */}
        <div className="flex items-center gap-3 self-stretch md:self-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 md:flex-none bg-warm-100 hover:bg-warm-200 text-charcoal-800 font-bold text-xs px-4 py-2.5 rounded-xl border border-warm-300 transition flex items-center justify-center gap-2 shadow-subtle"
          >
            <FileDown className="w-4 h-4 text-forest-700" />
            <span>Export CSV Dataset</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex-1 md:flex-none bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-subtle transition flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4 text-emerald-300" />
            <span>Print City Planner Brief</span>
          </button>
        </div>
      </div>

      {/* Spotlight Card: #1 Highest-Priority Hotspot */}
      <div className="bg-white rounded-2xl border-2 border-red-500/80 shadow-elevation overflow-hidden">
        
        {/* Spotlight Top Header */}
        <div className="bg-gradient-to-r from-red-600 via-red-700 to-amber-700 text-white p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded text-white">
                  Rank #1 Critical Hotspot Spotlight
                </span>
                <span className="text-xs bg-red-900/60 px-2 py-0.5 rounded font-mono font-bold">
                  Score {topHotspot.priorityScore}
                </span>
              </div>
              <h3 className="text-xl md:text-2xl font-black mt-1">
                {topHotspot.name}
              </h3>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/25 rounded-xl px-4 py-2 text-right">
            <div className="text-[11px] text-white/80 uppercase">Near Metro Station</div>
            <div className="text-sm font-extrabold text-white">{topHotspot.metroStationName}</div>
          </div>
        </div>

        {/* Deep Dive Content Body */}
        <div className="p-5 md:p-6 space-y-6">
          
          {/* Key Metric Snapshot */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-warm-50 p-3.5 rounded-xl border border-warm-200 text-center">
              <div className="text-[11px] text-charcoal-500 uppercase font-semibold">Current Shade</div>
              <div className="text-xl font-black text-red-600 mt-1">{topHotspot.shadePercentage}%</div>
              <div className="text-[10px] text-charcoal-500 mt-0.5">86% open sky radiation</div>
            </div>

            <div className="bg-warm-50 p-3.5 rounded-xl border border-warm-200 text-center">
              <div className="text-[11px] text-charcoal-500 uppercase font-semibold">Exposed Corridor</div>
              <div className="text-xl font-black text-red-600 mt-1">{topHotspot.exposedDistance}m</div>
              <div className="text-[10px] text-charcoal-500 mt-0.5">Out of {topHotspot.segmentLength}m total</div>
            </div>

            <div className="bg-warm-50 p-3.5 rounded-xl border border-warm-200 text-center">
              <div className="text-[11px] text-charcoal-500 uppercase font-semibold">Daily Beneficiaries</div>
              <div className="text-xl font-black text-forest-800 mt-1">
                {(topHotspot.expectedExpectedPedestriansDaily / 1000).toFixed(1)}k
              </div>
              <div className="text-[10px] text-charcoal-500 mt-0.5">Transit walkers daily</div>
            </div>

            <div className="bg-warm-50 p-3.5 rounded-xl border border-warm-200 text-center">
              <div className="text-[11px] text-charcoal-500 uppercase font-semibold">Feasibility Score</div>
              <div className="text-xl font-black text-charcoal-900 mt-1">{topHotspot.feasibilityScore}/100</div>
              <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">High modular capacity</div>
            </div>
          </div>

          {/* Root Cause & Scoring Decomposition */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-warm-50 p-4 rounded-xl border border-warm-200 space-y-3">
              <h4 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                Why This Location Ranks #1 (Root Causes)
              </h4>
              <p className="text-xs text-charcoal-700 leading-relaxed">
                {topHotspot.notes} As the primary western connection between Ahmedabad Junction Railway Station and the East-West metro terminus, this open concrete forecourt experiences intense thermal mass accumulation. Midday pavement infrared temperature surpasses <strong>56°C</strong>, creating severe cardiovascular and heat-exhaustion risks for intercity travelers carrying heavy luggage.
              </p>
              <div className="pt-2 border-t border-warm-200 text-[11px] text-charcoal-600 space-y-1">
                <div>• <strong>Exposure Score:</strong> {(100 - topHotspot.shadePercentage)}/100 (heavily weighted at 40%)</div>
                <div>• <strong>Pedestrian Density:</strong> {topHotspot.pedestrianFootfall}/100 (weighted at 30%)</div>
                <div>• <strong>Demographic Vulnerability:</strong> {topHotspot.vulnerabilityScore}/100 (elderly, families with children)</div>
              </div>
            </div>

            <div className="bg-forest-50/70 p-4 rounded-xl border border-forest-200 space-y-3">
              <h4 className="text-xs font-bold text-forest-900 uppercase tracking-wider flex items-center gap-1.5">
                <Tent className="w-4 h-4 text-forest-700" />
                Suggested Solution: {topHotspot.recommendedIntervention}
              </h4>
              <p className="text-xs text-charcoal-700 leading-relaxed">
                Deploy <strong>high-albedo tensile PTFE fabric canopies</strong> with integrated photovoltaic panels and native drought-tolerant green planter boxes. Modular foundation footings circumvent subterranean railway electrical cabling while providing immediate 80% solar blockage.
              </p>
              <div className="pt-2 border-t border-forest-200 text-[11px] text-forest-900 font-medium">
                🎯 <strong>Estimated Budget:</strong> ~₹4,80,000 for 350m continuous canopy coverage, preventing an estimated <strong>24,500 daily instances</strong> of heat discomfort.
              </div>
            </div>
          </div>

          {/* Phased Implementation Roadmap */}
          <div>
            <h4 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-forest-700" />
              Actionable 3-Phase Implementation Recommendation
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              
              {/* Phase 1 */}
              <div className="bg-white p-4 rounded-xl border border-warm-200 shadow-subtle space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                    Phase 1 (Months 1–2)
                  </span>
                  <span className="text-[11px] text-charcoal-500 font-semibold">Immediate</span>
                </div>
                <h5 className="text-xs font-bold text-charcoal-900">Tactical Shade & Hydration</h5>
                <p className="text-[11px] text-charcoal-600 leading-normal">
                  Install quick-deployment tension fabric sail structures along the direct crosswalk and set up free ORS / chilled water kiosks outside station gates.
                </p>
              </div>

              {/* Phase 2 */}
              <div className="bg-white p-4 rounded-xl border border-warm-200 shadow-subtle space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase bg-forest-100 text-forest-800 px-2 py-0.5 rounded">
                    Phase 2 (Months 3–6)
                  </span>
                  <span className="text-[11px] text-charcoal-500 font-semibold">Medium-Term</span>
                </div>
                <h5 className="text-xs font-bold text-charcoal-900">Tree Pit Excavation & Drip Irrigation</h5>
                <p className="text-[11px] text-charcoal-600 leading-normal">
                  Excavate 1.5m root trenches for native shade trees (Neem, Piloo, Gulmohar) connected to automated greywater drip lines for sustainable microclimate canopy.
                </p>
              </div>

              {/* Phase 3 */}
              <div className="bg-white p-4 rounded-xl border border-warm-200 shadow-subtle space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                    Phase 3 (Months 6–12)
                  </span>
                  <span className="text-[11px] text-charcoal-500 font-semibold">Long-Term</span>
                </div>
                <h5 className="text-xs font-bold text-charcoal-900">Cool Pavement Surfacing</h5>
                <p className="text-[11px] text-charcoal-600 leading-normal">
                  Resurface dark asphalt approaches with high-solar-reflectance index (SRI ≥ 78) permeable interlocking pavers to lower ambient ground radiation by 8°C.
                </p>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* Top 5 Ranked Corridor Overview Table (Clean Summary for Briefing) */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-warm-300 shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-charcoal-900 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-forest-700" />
            Top 5 Corridors Requiring Immediate Capital Allocation
          </h3>
          <span className="text-xs text-charcoal-500">
            Ranked by Multi-Criteria Priority Score
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-warm-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-warm-100 text-charcoal-700 font-bold uppercase text-[11px] border-b border-warm-200">
                <th className="py-2.5 px-3">Rank</th>
                <th className="py-2.5 px-3">Location Name</th>
                <th className="py-2.5 px-3">Metro Station</th>
                <th className="py-2.5 px-2">Current Shade</th>
                <th className="py-2.5 px-2">Footfall</th>
                <th className="py-2.5 px-3">Proposed Intervention</th>
                <th className="py-2.5 px-3 text-right">Priority Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-200 bg-white">
              {rankedHotspots.slice(0, 5).map((hs, i) => (
                <tr key={hs.id} className="hover:bg-warm-50">
                  <td className="py-2.5 px-3 font-bold font-mono">#{i + 1}</td>
                  <td className="py-2.5 px-3 font-bold text-charcoal-900">{hs.name}</td>
                  <td className="py-2.5 px-3 text-charcoal-700">{hs.metroStationName}</td>
                  <td className="py-2.5 px-2 font-mono text-red-600 font-bold">{hs.shadePercentage}%</td>
                  <td className="py-2.5 px-2 font-mono text-charcoal-800">{hs.pedestrianFootfall}/100</td>
                  <td className="py-2.5 px-3">
                    <span className="bg-forest-50 text-forest-900 px-2 py-0.5 rounded font-medium text-[11px]">
                      {hs.recommendedIntervention}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span className={`px-2 py-0.5 rounded border font-mono font-bold text-xs ${hs.badgeColor}`}>
                      {hs.priorityScore}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Disclaimer / Model Integrity Callout */}
        <div className="p-3 bg-warm-100 rounded-xl border border-warm-200 text-[11px] text-charcoal-600 flex items-start gap-2">
          <Info className="w-4 h-4 text-charcoal-500 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Data Integrity Statement:</strong> All pedestrian walking routes, shade percentages, and simulated investments represent an illustrative prototype dataset designed for Metro Hacks PS-11 demonstration. Real-world urban implementation requires in-situ LiDAR solar insolation validation and underground utility surveys by the Ahmedabad Municipal Corporation.
          </span>
        </div>
      </div>

    </div>
  );
}
