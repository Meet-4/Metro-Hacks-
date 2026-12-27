import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  Compass, 
  Layers, 
  AlertTriangle, 
  Sun, 
  Navigation,
  Train
} from 'lucide-react';
import { getSegmentColor } from '../utils/heatCalculations';
import { calculateSolarElevation } from '../utils/liveClimate';

// Custom Map center updater component
function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, map]);
  return null;
}

// Helper to create HTML DivIcons so Leaflet never suffers from missing default PNG icon bugs
function createStationIcon() {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="background-color: #14432F; color: white; border: 2px solid #FFFFFF; border-radius: 9999px; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(20,67,47,0.4); font-size: 14px; font-weight: bold;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <rect width="16" height="16" x="4" y="3" rx="2"></rect>
          <path d="M4 11h16"></path>
          <path d="M12 3v8"></path>
          <path d="m8 19-2 3"></path>
          <path d="m18 22-2-3"></path>
          <circle cx="8" cy="15" r="1"></circle>
          <circle cx="16" cy="15" r="1"></circle>
        </svg>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });
}

function createOriginIcon() {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="background-color: #2563EB; color: white; border: 2px solid #FFFFFF; border-radius: 9999px; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(37,99,235,0.4); font-size: 12px; font-weight: bold;">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 14 14"></polyline>
        </svg>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16]
  });
}

function createHotspotIcon(priorityScore) {
  let bgColor = '#10B981'; // low
  if (priorityScore >= 75) bgColor = '#DC2626'; // high
  else if (priorityScore >= 55) bgColor = '#D97706'; // medium

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="background-color: ${bgColor}; color: white; border: 2.5px solid #FFFFFF; border-radius: 9999px; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.35); font-weight: 800; font-size: 11px;">
        ${Math.round(priorityScore)}
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16]
  });
}

function createUserLocationIcon() {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="background-color: #0EA5E9; border: 3px solid #FFFFFF; border-radius: 9999px; width: 18px; height: 18px; box-shadow: 0 0 0 5px rgba(14,165,233,0.28);"></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10]
  });
}

/**
 * Project [lat, lng] geographic coordinates onto the 800x500 SVG schematic canvas.
 */
function projectCoordsToSvg(coords, bounds) {
  if (!coords || coords.length < 2) return [400, 250];
  const [lat, lng] = coords;
  const padX = 85;
  const padY = 75;
  const width = 800 - padX * 2;
  const height = 500 - padY * 2;
  const lngSpan = Math.max(0.01, bounds.maxLng - bounds.minLng);
  const latSpan = Math.max(0.01, bounds.maxLat - bounds.minLat);

  const x = padX + ((lng - bounds.minLng) / lngSpan) * width;
  const y = padY + ((bounds.maxLat - lat) / latSpan) * height;
  return [Math.round(x), Math.round(y)];
}

const EAST_WEST_ORDER = ['thaltej', 'old-high-court', 'kalupur', 'vastral-gam'];

export default function MapViewer({
  center = [23.0371, 72.5714],
  zoom = 14,
  stations = [],
  activeRoute = null,
  origin = null,
  userLocation = null,
  hotspots = [],
  selectedHotspotId = null,
  onSelectHotspot = null,
  viewMode = 'commuter' // 'commuter' or 'dashboard'
}) {
  const [useSchematicFallback, setUseSchematicFallback] = useState(false);
  const [tileError, setTileError] = useState(false);
  const solarElevation = useMemo(() => calculateSolarElevation(), []);

  // Geographic bounding box across stations, hotspots, origin, and active segments for SVG schematic
  const schematicBounds = useMemo(() => {
    const pts = [];
    stations.forEach(s => s.coordinates && pts.push(s.coordinates));
    hotspots.forEach(h => h.coordinates && pts.push(h.coordinates));
    if (origin?.coordinates) pts.push(origin.coordinates);
    if (activeRoute?.segments) {
      activeRoute.segments.forEach(seg => {
        seg.pathCoords?.forEach(c => pts.push(c));
      });
    }
    if (pts.length === 0) {
      return { minLat: 23.0, maxLat: 23.06, minLng: 72.51, maxLng: 72.66 };
    }
    const lats = pts.map(p => p[0]);
    const lngs = pts.map(p => p[1]);
    return {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs)
    };
  }, [stations, hotspots, origin, activeRoute]);

  const eastWestLinePoints = useMemo(() => {
    return EAST_WEST_ORDER
      .map(id => stations.find(s => s.id === id))
      .filter(Boolean)
      .map(s => projectCoordsToSvg(s.coordinates, schematicBounds));
  }, [stations, schematicBounds]);

  // If tile layer errors out (e.g. offline/no internet), automatically offer or fallback
  const handleTileError = () => {
    setTileError(true);
  };

  return (
    <div className="relative w-full h-full min-h-[440px] md:min-h-[520px] rounded-2xl overflow-hidden border border-warm-300/80 shadow-card bg-warm-100 flex flex-col">
      {/* Top Map Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left Badge: Status & Ahmedabad Context */}
        <div className="pointer-events-auto bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-warm-300 shadow-subtle flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-forest-600 animate-pulse"></span>
          <span className="text-xs font-bold text-forest-900 tracking-wide uppercase">
            Ahmedabad Metro Microclimate Map
          </span>
          <span className="text-[11px] text-charcoal-500 font-mono hidden sm:inline">
            (Illustrative Model)
          </span>
        </div>

        {/* Right Buttons: Schematic Switcher & Legend toggle */}
        <div className="pointer-events-auto flex items-center gap-2">
          {tileError && (
            <div className="bg-amber-100 text-amber-800 text-xs px-2.5 py-1 rounded-lg border border-amber-300 flex items-center gap-1 font-medium shadow-sm">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Offline Tiles</span>
            </div>
          )}

          <button
            onClick={() => setUseSchematicFallback(!useSchematicFallback)}
            className="bg-white/95 backdrop-blur-md hover:bg-warm-100 text-charcoal-800 text-xs font-semibold px-3 py-1.5 rounded-xl border border-warm-300 shadow-subtle transition flex items-center gap-1.5"
            title="Toggle between geographic map and offline schematic visualization"
          >
            <Compass className="w-3.5 h-3.5 text-forest-700" />
            <span>{useSchematicFallback ? 'Show Geo Map' : 'Schematic View'}</span>
          </button>
        </div>
      </div>

      {/* Main Map Rendering Area */}
      {!useSchematicFallback ? (
        <div className="w-full h-full relative flex-1">
          <MapContainer
            center={center}
            zoom={zoom}
            scrollWheelZoom={true}
            className="w-full h-full"
            style={{ minHeight: '100%', width: '100%' }}
          >
            <ChangeView center={center} zoom={zoom} />
            
            {/* Clean, high-legibility light CartoDB Positron / OSM tiles */}
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              subdomains="abcd"
              maxZoom={19}
              eventHandlers={{
                tileerror: handleTileError
              }}
            />

            {/* Metro Station Pins */}
            {stations.map(stn => (
              <Marker
                key={stn.id}
                position={stn.coordinates}
                icon={createStationIcon()}
              >
                <Popup>
                  <div className="p-1 max-w-[230px]">
                    <div className="flex items-center gap-1.5 text-forest-800 font-bold text-sm">
                      <Train className="w-4 h-4" />
                      <span>{stn.name} Metro</span>
                    </div>
                    <div className="text-[11px] text-charcoal-600 mt-0.5">{stn.line}</div>
                    <div className="text-xs text-charcoal-700 mt-1.5 bg-warm-100 p-1.5 rounded border border-warm-200">
                      {stn.description}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-charcoal-600">
                      <span>Zone: <strong>{stn.heatZone}</strong></span>
                      <span>{(stn.averageDailyFootfall / 1000).toFixed(0)}k/day</span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Live GPS User Location Marker */}
            {viewMode === 'commuter' && userLocation && (
              <Marker position={userLocation} icon={createUserLocationIcon()}>
                <Popup>
                  <div className="p-1 text-xs">
                    <div className="font-bold text-sky-700">Your GPS Position</div>
                    <div className="font-mono text-[10px] text-charcoal-600 mt-0.5">
                      {userLocation[0].toFixed(4)}, {userLocation[1].toFixed(4)}
                    </div>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Commuter Origin Marker */}
            {viewMode === 'commuter' && origin && origin.coordinates && (
              <Marker
                position={origin.coordinates}
                icon={createOriginIcon()}
              >
                <Popup>
                  <div className="p-1">
                    <div className="text-blue-700 font-bold text-xs flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5" />
                      Origin Point
                    </div>
                    <div className="text-sm font-semibold text-charcoal-900">{origin.name}</div>
                    <div className="text-[11px] text-charcoal-600 mt-1">{origin.description}</div>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Commuter Route Segments */}
            {viewMode === 'commuter' && activeRoute && activeRoute.segments && (
              activeRoute.segments.map((seg, idx) => {
                const color = getSegmentColor(seg.shadeFraction);
                const isDashed = seg.shadeFraction < 0.35; // dashed indicates intense unshaded exposure
                return (
                  <Polyline
                    key={seg.id || idx}
                    positions={seg.pathCoords}
                    pathOptions={{
                      color: color,
                      weight: 7,
                      opacity: 0.9,
                      dashArray: isDashed ? '8, 8' : undefined,
                      lineCap: 'round',
                      lineJoin: 'round'
                    }}
                  >
                    <Popup>
                      <div className="p-1 text-xs">
                        <div className="font-bold text-charcoal-900">{seg.name}</div>
                        <div className="mt-1 flex items-center justify-between gap-3 text-charcoal-700">
                          <span>Length: <strong>{seg.length}m</strong></span>
                          <span>Shade: <strong style={{ color }}>{Math.round(seg.shadeFraction * 100)}%</strong></span>
                        </div>
                        <div className="mt-1 text-[11px] text-charcoal-600">
                          Surface: {seg.surface}
                        </div>
                        <div className="mt-1 text-[10px] text-charcoal-500 italic">
                          Thermal Burden Factor: {seg.exposureMultiplier}x
                        </div>
                      </div>
                    </Popup>
                  </Polyline>
                );
              })
            )}

            {/* Hotspot Pins for Dashboard View */}
            {viewMode === 'dashboard' && hotspots.map(hs => (
              <Marker
                key={hs.id}
                position={hs.coordinates}
                icon={createHotspotIcon(hs.priorityScore || 70)}
                eventHandlers={{
                  click: () => onSelectHotspot && onSelectHotspot(hs.id)
                }}
              >
                <Popup>
                  <div className="p-1 max-w-[240px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-charcoal-900">{hs.name}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${hs.badgeColor || 'bg-red-100 text-red-800'}`}>
                        Score {Math.round(hs.priorityScore)}
                      </span>
                    </div>
                    <div className="text-[11px] text-charcoal-600 mt-1">
                      Near: {hs.metroStationName}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 mt-2 text-[11px] bg-warm-100 p-1.5 rounded border border-warm-200">
                      <div>Shade: <strong>{hs.shadePercentage}%</strong></div>
                      <div>Footfall: <strong>{hs.pedestrianFootfall}/100</strong></div>
                      <div>Length: <strong>{hs.segmentLength}m</strong></div>
                      <div>Exposed: <strong>{hs.exposedDistance || Math.round(hs.segmentLength * (1 - hs.shadePercentage/100))}m</strong></div>
                    </div>
                    <div className="mt-2 text-[11px] text-forest-800 font-medium">
                      🎯 Intervention: {hs.recommendedIntervention}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      ) : (
        /* Reliable SVG Schematic Map Fallback */
        <div className="w-full h-full relative flex-1 bg-[#F5F2EB] p-4 flex flex-col items-center justify-center overflow-hidden">
          <div className="absolute top-12 left-4 text-xs text-charcoal-600 font-semibold bg-white/90 px-3 py-1.5 rounded-lg border border-warm-300 shadow-sm z-10">
            Schematic Topological Network (100% Offline Resilience)
          </div>

          <svg className="w-full h-full max-h-[460px]" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E5DDCF" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="800" height="500" fill="url(#grid)" />

            {/* Projected GMRC East-West Metro Rail Line */}
            {eastWestLinePoints.length >= 2 && (
              <polyline
                points={eastWestLinePoints.map(p => p.join(',')).join(' ')}
                fill="none"
                stroke="#0F3324"
                strokeWidth="5"
                strokeDasharray="10, 6"
              />
            )}

            {/* Projected Metro Station Nodes */}
            {stations.map(stn => {
              const [sx, sy] = projectCoordsToSvg(stn.coordinates, schematicBounds);
              return (
                <g key={stn.id} transform={`translate(${sx}, ${sy})`}>
                  <circle r="13" fill="#14432F" stroke="#FFFFFF" strokeWidth="3" />
                  <circle r="4" fill="#AFDFC6" />
                  <text y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14432F">
                    {stn.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}

            {/* Dynamic Commuter Route Segments in Schematic Mode */}
            {viewMode === 'commuter' && activeRoute && activeRoute.segments && (
              <g>
                {activeRoute.segments.map((seg, idx) => {
                  const pts = (seg.pathCoords || [])
                    .map(c => projectCoordsToSvg(c, schematicBounds).join(','))
                    .join(' ');
                  const color = getSegmentColor(seg.shadeFraction);
                  const isDashed = seg.shadeFraction < 0.35;
                  return (
                    <polyline
                      key={seg.id || idx}
                      points={pts}
                      fill="none"
                      stroke={color}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={isDashed ? '8, 6' : undefined}
                    />
                  );
                })}
                {origin && origin.coordinates && (() => {
                  const [ox, oy] = projectCoordsToSvg(origin.coordinates, schematicBounds);
                  return (
                    <g transform={`translate(${ox}, ${oy})`}>
                      <circle r="9" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
                      <text y="-14" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A8A">
                        {origin.name.split(' ').slice(0, 2).join(' ')}
                      </text>
                    </g>
                  );
                })()}
              </g>
            )}

            {/* Dynamic Projected Hotspots in Dashboard Mode */}
            {viewMode === 'dashboard' && hotspots.map(hs => {
              const [hx, hy] = projectCoordsToSvg(hs.coordinates, schematicBounds);
              const isSelected = selectedHotspotId === hs.id;

              return (
                <g
                  key={hs.id}
                  transform={`translate(${hx}, ${hy})`}
                  className="cursor-pointer"
                  onClick={() => onSelectHotspot && onSelectHotspot(hs.id)}
                >
                  <circle
                    r={isSelected ? '17' : '12'}
                    fill={hs.priorityScore >= 75 ? '#DC2626' : hs.priorityScore >= 55 ? '#D97706' : '#10B981'}
                    stroke="#FFFFFF"
                    strokeWidth={isSelected ? '3.5' : '2'}
                  />
                  <text y="4" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">
                    {Math.round(hs.priorityScore)}
                  </text>
                  <text y="-17" textAnchor="middle" fontSize="9" fontWeight="600" fill="#23201C">
                    {hs.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Floating Bottom Legend */}
      <div className="absolute bottom-3 left-3 right-3 z-[1000] pointer-events-none flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-warm-300 shadow-subtle flex flex-wrap items-center gap-3 text-xs text-charcoal-700">
          <span className="font-bold text-charcoal-900 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-forest-700" />
            Segment Exposure:
          </span>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white"></span>
            <span>&gt;65% Shaded</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-white"></span>
            <span>35–65% Moderate</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-red-500 border border-white"></span>
            <span>&lt;35% Severe Sun</span>
          </div>
        </div>

        <div className="pointer-events-auto bg-forest-900 text-white/95 text-[11px] font-medium px-3 py-1.5 rounded-xl shadow-subtle border border-forest-700 flex items-center gap-1.5">
          <Sun className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {solarElevation > 0
              ? `Live Solar Elevation: ${solarElevation}°`
              : 'After Sunset (Low Direct UV)'}
          </span>
        </div>
      </div>
    </div>
  );
}
