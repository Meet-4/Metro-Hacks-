import React, { useState, useMemo } from 'react';
import { 
  Navigation, 
  Zap, 
  Trees, 
  Sun, 
  Flame, 
  ShieldAlert, 
  Droplets, 
  CheckCircle2, 
  Info, 
  Sparkles, 
  Layers,
  ThermometerSnowflake,
  HeartHandshake,
  LocateFixed
} from 'lucide-react';
import MapViewer from './MapViewer';
import { 
  AHMEDABAD_METRO_STATIONS, 
  COMMUTER_ORIGINS, 
  SAMPLE_ROUTES, 
  AHMEDABAD_HEAT_ADVISORY 
} from '../data/ahmedabadData';
import { calculateRouteScore } from '../utils/heatCalculations';
import { findNearestOrigin } from '../utils/liveClimate';

export default function CommuterPlanner({ climateData = AHMEDABAD_HEAT_ADVISORY }) {
  // Current selected origin and destination (synced initially to first origin's target station)
  const [selectedOriginId, setSelectedOriginId] = useState(COMMUTER_ORIGINS[0].id);
  const [selectedStationId, setSelectedStationId] = useState(
    COMMUTER_ORIGINS[0].targetStationId || AHMEDABAD_METRO_STATIONS[0].id
  );
  const [selectedPreference, setSelectedPreference] = useState('shaded'); // 'shaded' | 'fastest'
  const [userLocation, setUserLocation] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('');

  // Selected Origin & Destination objects
  const selectedOrigin = useMemo(() => {
    return COMMUTER_ORIGINS.find(o => o.id === selectedOriginId) || COMMUTER_ORIGINS[0];
  }, [selectedOriginId]);

  const selectedStation = useMemo(() => {
    return AHMEDABAD_METRO_STATIONS.find(s => s.id === selectedStationId) || AHMEDABAD_METRO_STATIONS[0];
  }, [selectedStationId]);

  // Find sample route pair matching current selection, or fallback to closest matching route pair
  const { currentRouteBundle, isExactRouteMatch } = useMemo(() => {
    const match = SAMPLE_ROUTES.find(
      r => r.originId === selectedOriginId && r.destinationStationId === selectedStationId
    );
    if (match) {
      return { currentRouteBundle: match, isExactRouteMatch: true };
    }

    // Fallback: match by destination station or return the first route bundle
    const fallbackMatch =
      SAMPLE_ROUTES.find(r => r.destinationStationId === selectedStationId) || SAMPLE_ROUTES[0];
    return { currentRouteBundle: fallbackMatch, isExactRouteMatch: false };
  }, [selectedOriginId, selectedStationId]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported by this browser.');
      return;
    }
    setGpsStatus('Locating...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(coords);
        const nearest = findNearestOrigin(coords[0], coords[1], COMMUTER_ORIGINS);
        if (nearest) {
          setSelectedOriginId(nearest.id);
          if (nearest.targetStationId) {
            setSelectedStationId(nearest.targetStationId);
          }
          setGpsStatus(`Matched nearest hub: ${nearest.name}`);
        } else {
          setGpsStatus('GPS location active.');
        }
      },
      () => {
        setGpsStatus('Location access denied or unavailable.');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  // Dynamic calculations for both routes using the scoring engine
  const fastestMetrics = useMemo(() => {
    return calculateRouteScore(currentRouteBundle.routes.fastest, selectedPreference);
  }, [currentRouteBundle, selectedPreference]);

  const shadedMetrics = useMemo(() => {
    return calculateRouteScore(currentRouteBundle.routes.shaded, selectedPreference);
  }, [currentRouteBundle, selectedPreference]);

  // Currently active route object according to selected preference
  const activeRoute = useMemo(() => {
    return selectedPreference === 'shaded' 
      ? currentRouteBundle.routes.shaded 
      : currentRouteBundle.routes.fastest;
  }, [currentRouteBundle, selectedPreference]);

  const activeMetrics = useMemo(() => {
    return selectedPreference === 'shaded' ? shadedMetrics : fastestMetrics;
  }, [selectedPreference, shadedMetrics, fastestMetrics]);

  // Calculate delta comparison values
  const exposureSavedMeters = Math.max(0, fastestMetrics.exposedDistance - shadedMetrics.exposedDistance);
  const extraMinutes = Math.max(0, Math.round((shadedMetrics.timeMinutes - fastestMetrics.timeMinutes) * 10) / 10);
  const heatBurdenReductionPct = Math.round(
    ((fastestMetrics.heatBurden - shadedMetrics.heatBurden) / Math.max(1, fastestMetrics.heatBurden)) * 100
  );

  // Map center coordinates
  const mapCenter = useMemo(() => {
    if (activeRoute && activeRoute.segments && activeRoute.segments[0] && activeRoute.segments[0].pathCoords) {
      return activeRoute.segments[0].pathCoords[0];
    }
    return selectedStation.coordinates;
  }, [activeRoute, selectedStation]);

  return (
    <div className="space-y-6">
      {/* Top Header / Value Prop */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-warm-300 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-forest-100 text-forest-800 text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-forest-200">
              Module A • Commuter Planner
            </span>
            <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
              <Sun className="w-3 h-3 text-amber-600" />
              Ahmedabad Heat Index: {climateData.heatIndexC}°C • UV {climateData.uvIndex}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-charcoal-900 tracking-tight">
            Last-Mile Shaded Route Navigation
          </h2>
          <p className="text-sm text-charcoal-600 mt-1">
            Real-time heat-adjusted walking paths connecting Ahmedabad hubs to metro stations.
          </p>
        </div>

        {/* Quick Route Preference Switcher */}
        <div className="bg-warm-100 p-1.5 rounded-xl border border-warm-200 flex items-center gap-1 self-stretch md:self-auto">
          <button
            onClick={() => setSelectedPreference('shaded')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              selectedPreference === 'shaded'
                ? 'bg-forest-800 text-white shadow-subtle'
                : 'text-charcoal-700 hover:text-charcoal-900 hover:bg-white/60'
            }`}
          >
            <Trees className="w-4 h-4 text-emerald-300" />
            <span>More Shade (Recommended)</span>
          </button>
          <button
            onClick={() => setSelectedPreference('fastest')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              selectedPreference === 'fastest'
                ? 'bg-charcoal-800 text-white shadow-subtle'
                : 'text-charcoal-700 hover:text-charcoal-900 hover:bg-white/60'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>Fastest Route</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Control & Comparison Column + Map Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Route Selector & Metric Comparison (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Trip Selection Card */}
          <div className="bg-white rounded-2xl p-5 border border-warm-300 shadow-card space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-charcoal-800 uppercase tracking-wider flex items-center gap-2">
                <Navigation className="w-4 h-4 text-forest-700" />
                Configure Pedestrian Trip
              </h3>
              <button
                type="button"
                onClick={handleLocateMe}
                className="text-[11px] font-semibold text-forest-800 bg-forest-50 hover:bg-forest-100 border border-forest-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
                title="Find nearest Ahmedabad hub using browser GPS"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>Use My GPS</span>
              </button>
            </div>
            {gpsStatus && (
              <p className="text-[11px] text-forest-800 bg-forest-50/70 px-2.5 py-1 rounded-lg border border-forest-200">
                {gpsStatus}
              </p>
            )}

            {/* Origin Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">
                Starting Location (Ahmedabad Origin)
              </label>
              <select
                value={selectedOriginId}
                onChange={(e) => {
                  const newOriginId = e.target.value;
                  setSelectedOriginId(newOriginId);
                  const matchedOrigin = COMMUTER_ORIGINS.find(o => o.id === newOriginId);
                  if (matchedOrigin && matchedOrigin.targetStationId) {
                    setSelectedStationId(matchedOrigin.targetStationId);
                  }
                }}
                className="w-full bg-warm-50 border border-warm-300 text-charcoal-900 text-xs font-medium rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-forest-600 transition"
              >
                {COMMUTER_ORIGINS.map(org => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-charcoal-500 mt-1">
                {selectedOrigin.description}
              </p>
            </div>

            {/* Destination Metro Station Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">
                Destination Metro Station (GMRC)
              </label>
              <select
                value={selectedStationId}
                onChange={(e) => setSelectedStationId(e.target.value)}
                className="w-full bg-warm-50 border border-warm-300 text-charcoal-900 text-xs font-medium rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-forest-600 transition"
              >
                {AHMEDABAD_METRO_STATIONS.map(stn => (
                  <option key={stn.id} value={stn.id}>
                    {stn.name} Metro ({stn.line})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-charcoal-500 mt-1">
                {selectedStation.description}
              </p>
            </div>

            <div className="pt-2 border-t border-warm-200 space-y-1">
              <div className="flex items-center justify-between text-xs text-charcoal-600">
                <span className="font-semibold text-forest-800">Route Bundle:</span>
                <span className="font-medium text-charcoal-900">{currentRouteBundle.title}</span>
              </div>
              {!isExactRouteMatch && (
                <p className="text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                  Showing pre-mapped sample corridor for {selectedStation.name} (live arbitrary-point routing requires an OSM routing backend).
                </p>
              )}
            </div>
          </div>

          {/* Interactive Route Choice Cards (Fastest vs Shaded) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-charcoal-600 uppercase tracking-wider">
              Compare Route Choices
            </h3>

            {/* Option A: Shaded Route Card */}
            <div
              onClick={() => setSelectedPreference('shaded')}
              className={`p-4 rounded-2xl border cursor-pointer transition relative overflow-hidden ${
                selectedPreference === 'shaded'
                  ? 'bg-forest-50/70 border-forest-600 ring-2 ring-forest-600/20 shadow-card'
                  : 'bg-white border-warm-300 hover:border-forest-400 hover:bg-forest-50/20'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-forest-700 text-white flex items-center justify-center">
                    <Trees className="w-4 h-4 text-emerald-200" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-charcoal-900">More Shade Route</h4>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                        Recommended
                      </span>
                    </div>
                    <p className="text-[11px] text-charcoal-600 mt-0.5">
                      Tree canopy & architectural haveli shade buffers
                    </p>
                  </div>
                </div>
                {selectedPreference === 'shaded' && (
                  <CheckCircle2 className="w-5 h-5 text-forest-700 flex-shrink-0" />
                )}
              </div>

              {/* Shaded Metrics Grid */}
              <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-warm-200/80 text-center">
                <div className="bg-white/80 rounded-lg p-1.5 border border-warm-200">
                  <div className="text-[10px] text-charcoal-500 uppercase">Shade</div>
                  <div className="text-xs font-extrabold text-emerald-700">{shadedMetrics.shadePercentage}%</div>
                </div>
                <div className="bg-white/80 rounded-lg p-1.5 border border-warm-200">
                  <div className="text-[10px] text-charcoal-500 uppercase">Walk Time</div>
                  <div className="text-xs font-extrabold text-charcoal-800">{shadedMetrics.timeMinutes} min</div>
                </div>
                <div className="bg-white/80 rounded-lg p-1.5 border border-warm-200">
                  <div className="text-[10px] text-charcoal-500 uppercase">Unshaded</div>
                  <div className="text-xs font-extrabold text-forest-700">{shadedMetrics.exposedDistance}m</div>
                </div>
                <div className="bg-white/80 rounded-lg p-1.5 border border-warm-200">
                  <div className="text-[10px] text-charcoal-500 uppercase">Heat Burden</div>
                  <div className="text-xs font-extrabold text-emerald-700">{shadedMetrics.heatBurden}</div>
                </div>
              </div>
            </div>

            {/* Option B: Fastest Route Card */}
            <div
              onClick={() => setSelectedPreference('fastest')}
              className={`p-4 rounded-2xl border cursor-pointer transition relative overflow-hidden ${
                selectedPreference === 'fastest'
                  ? 'bg-amber-50/70 border-amber-600 ring-2 ring-amber-600/20 shadow-card'
                  : 'bg-white border-warm-300 hover:border-amber-400 hover:bg-amber-50/20'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-charcoal-800 text-white flex items-center justify-center">
                    <Zap className="w-4 h-4 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-charcoal-900">Fastest Direct Route</h4>
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">
                        Direct Arterial
                      </span>
                    </div>
                    <p className="text-[11px] text-charcoal-600 mt-0.5">
                      Straight road corridor with minimal canopy
                    </p>
                  </div>
                </div>
                {selectedPreference === 'fastest' && (
                  <CheckCircle2 className="w-5 h-5 text-amber-700 flex-shrink-0" />
                )}
              </div>

              {/* Fastest Metrics Grid */}
              <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-warm-200/80 text-center">
                <div className="bg-white/80 rounded-lg p-1.5 border border-warm-200">
                  <div className="text-[10px] text-charcoal-500 uppercase">Shade</div>
                  <div className="text-xs font-extrabold text-red-600">{fastestMetrics.shadePercentage}%</div>
                </div>
                <div className="bg-white/80 rounded-lg p-1.5 border border-warm-200">
                  <div className="text-[10px] text-charcoal-500 uppercase">Walk Time</div>
                  <div className="text-xs font-extrabold text-charcoal-800">{fastestMetrics.timeMinutes} min</div>
                </div>
                <div className="bg-white/80 rounded-lg p-1.5 border border-warm-200">
                  <div className="text-[10px] text-charcoal-500 uppercase">Unshaded</div>
                  <div className="text-xs font-extrabold text-red-600">{fastestMetrics.exposedDistance}m</div>
                </div>
                <div className="bg-white/80 rounded-lg p-1.5 border border-warm-200">
                  <div className="text-[10px] text-charcoal-500 uppercase">Heat Burden</div>
                  <div className="text-xs font-extrabold text-red-600">{fastestMetrics.heatBurden}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Rationale Explanation Panel */}
          <div className="bg-white rounded-2xl p-5 border border-warm-300 shadow-card">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-forest-700" />
              <h3 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider">
                Route Recommendation Rationale
              </h3>
            </div>
            
            {selectedPreference === 'shaded' ? (
              <div className="space-y-2 text-xs text-charcoal-700">
                <p className="leading-relaxed">
                  Choosing the <strong className="text-forest-800">More Shade Route</strong> saves{' '}
                  <span className="font-extrabold text-forest-700 bg-forest-100 px-1.5 py-0.5 rounded">
                    {exposureSavedMeters} meters
                  </span>{' '}
                  of direct midday solar exposure and slashes physiological thermal stress by{' '}
                  <span className="font-extrabold text-forest-700 bg-forest-100 px-1.5 py-0.5 rounded">
                    {heatBurdenReductionPct}%
                  </span>, at the cost of only{' '}
                  <span className="font-semibold text-charcoal-900">+{extraMinutes} minutes</span> walking detour.
                </p>
                <div className="p-3 bg-forest-50/80 rounded-xl border border-forest-200 text-[11px] text-forest-900 leading-normal flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-700 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Urban Climate Benefit:</strong> Pavement surface temperatures under the tree canopy stay ~15°C cooler than the open asphalt corridor, preventing premature commuter thermal fatigue before entering the metro.
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-charcoal-700">
                <p className="leading-relaxed">
                  The <strong className="text-charcoal-900">Fastest Route</strong> saves{' '}
                  <span className="font-bold text-charcoal-900">{extraMinutes} minutes</span>, but exposes you to{' '}
                  <span className="font-bold text-red-600">{fastestMetrics.exposedDistance} meters</span> of unshaded roadway with intense ground-reflected radiation.
                </p>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-normal flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Caution:</strong> Direct solar radiation at 43°C can accelerate dehydration by up to 40%. Drink water and seek intermittent tree shade.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Segment-by-Segment Exposure Breakdown */}
          <div className="bg-white rounded-2xl p-5 border border-warm-300 shadow-card">
            <h3 className="text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-forest-700" />
                Active Route Segments ({activeRoute.segments.length})
              </span>
              <span className="text-[11px] font-mono text-charcoal-500 lowercase">
                total {activeMetrics.distance}m
              </span>
            </h3>

            <div className="space-y-2.5">
              {activeRoute.segments.map((seg, idx) => {
                const shadePct = Math.round(seg.shadeFraction * 100);
                let badgeClass = "bg-emerald-100 text-emerald-800 border-emerald-300";
                if (seg.shadeFraction < 0.35) badgeClass = "bg-red-100 text-red-800 border-red-300";
                else if (seg.shadeFraction < 0.65) badgeClass = "bg-amber-100 text-amber-800 border-amber-300";

                return (
                  <div 
                    key={seg.id || idx} 
                    className="p-3 rounded-xl bg-warm-50 border border-warm-200/80 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-charcoal-900 truncate">
                        {idx + 1}. {seg.name}
                      </div>
                      <div className="text-[11px] text-charcoal-500 mt-0.5 flex items-center gap-2">
                        <span>{seg.length}m</span>
                        <span>•</span>
                        <span>{seg.surface}</span>
                        <span>•</span>
                        <span>{seg.exposureMultiplier}x factor</span>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded-lg border font-bold text-xs flex-shrink-0 ${badgeClass}`}>
                      {shadePct}% Shade
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Column: Interactive Map & Heat Awareness Panel (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Map Viewer Component */}
          <div className="h-[460px] md:h-[540px]">
            <MapViewer
              center={mapCenter}
              zoom={15}
              stations={AHMEDABAD_METRO_STATIONS}
              activeRoute={activeRoute}
              origin={selectedOrigin}
              userLocation={userLocation}
              viewMode="commuter"
            />
          </div>

          {/* Real-time Heat-Awareness Advisory Panel */}
          <div className="bg-gradient-to-br from-warm-50 via-white to-warm-100 rounded-2xl p-5 md:p-6 border border-warm-300 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-warm-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
                  <Sun className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal-900">
                    Ahmedabad Heat Action Plan Advisory
                  </h3>
                  <p className="text-[11px] text-charcoal-600">
                    Precautionary guidance aligned with AMC Heat Action Plan guidelines
                  </p>
                </div>
              </div>
              <div className="bg-red-50 text-red-700 text-xs font-bold px-3 py-1 rounded-full border border-red-200 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{climateData.advisoryAlert}</span>
              </div>
            </div>

            {/* 4 Heat Guidelines Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
              {AHMEDABAD_HEAT_ADVISORY.guidelines.map((guide, i) => (
                <div 
                  key={i} 
                  className="bg-white p-3.5 rounded-xl border border-warm-200/90 shadow-subtle flex items-start gap-3"
                >
                  <div className="w-7 h-7 rounded-lg bg-forest-100 text-forest-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {guide.icon === 'droplet' && <Droplets className="w-3.5 h-3.5 text-blue-600" />}
                    {guide.icon === 'shield' && <ShieldAlert className="w-3.5 h-3.5 text-forest-700" />}
                    {guide.icon === 'sun' && <Flame className="w-3.5 h-3.5 text-amber-600" />}
                    {guide.icon === 'umbrella' && <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-charcoal-900">{guide.title}</h4>
                    <p className="text-[11px] text-charcoal-600 mt-1 leading-relaxed">
                      {guide.tip}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Metro Commuter Station Tip */}
            <div className="mt-4 p-3 bg-forest-50/70 rounded-xl border border-forest-200 flex items-center justify-between gap-3 text-xs text-forest-900">
              <div className="flex items-center gap-2">
                <ThermometerSnowflake className="w-4 h-4 text-forest-700 flex-shrink-0" />
                <span>
                  <strong>Air-Conditioned Transit Oasis:</strong> All GMRC metro stations maintain concourse temps of 24°C with free drinking water kiosks on concourse levels.
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
