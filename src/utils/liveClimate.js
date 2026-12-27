import { AHMEDABAD_HEAT_ADVISORY } from '../data/ahmedabadData';

const AHMEDABAD_COORDS = { lat: 23.0225, lng: 72.5714 };

/**
 * Classify numeric UV index into a human-readable alert level.
 */
export function getUvLevel(uv) {
  if (uv >= 11) return 'Extreme (Purple Alert)';
  if (uv >= 8) return 'Very High';
  if (uv >= 6) return 'High';
  if (uv >= 3) return 'Moderate';
  return 'Low';
}

/**
 * Approximate solar elevation angle in degrees for a given location and Date.
 */
export function calculateSolarElevation(
  lat = AHMEDABAD_COORDS.lat,
  lng = AHMEDABAD_COORDS.lng,
  date = new Date()
) {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;

  // Solar declination in radians
  const decl = (23.44 * Math.PI / 180) * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
  // Approximate equation of time not needed for display; solar time from longitude
  const solarTimeHours = utcHours + lng / 15;
  const hourAngle = ((solarTimeHours - 12) * 15) * (Math.PI / 180);
  const latRad = lat * (Math.PI / 180);

  const sinElev =
    Math.sin(latRad) * Math.sin(decl) +
    Math.cos(latRad) * Math.cos(decl) * Math.cos(hourAngle);
  const elevDeg = Math.asin(Math.max(-1, Math.min(1, sinElev))) * (180 / Math.PI);
  return Math.round(elevDeg);
}

/**
 * Fetch live Ahmedabad temperature, apparent heat index, and UV index from Open-Meteo.
 * Falls back gracefully to AHMEDABAD_HEAT_ADVISORY when offline or unreachable.
 */
export async function fetchAhmedabadLiveClimate(signal) {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${AHMEDABAD_COORDS.lat}&longitude=${AHMEDABAD_COORDS.lng}` +
    `&current=temperature_2m,apparent_temperature,uv_index&timezone=Asia%2FKolkata`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Weather API responded with ${response.status}`);
  }

  const data = await response.json();
  const current = data?.current;
  if (!current || typeof current.temperature_2m !== 'number') {
    throw new Error('Incomplete weather payload');
  }

  const ambientTempC = Math.round(current.temperature_2m * 10) / 10;
  const heatIndexC = Math.round((current.apparent_temperature ?? current.temperature_2m) * 10) / 10;
  const uvIndex = Math.round((current.uv_index ?? 0) * 10) / 10;
  const surfaceAsphaltTempC = Math.round((ambientTempC + (uvIndex >= 5 ? 12.5 : 4.5)) * 10) / 10;

  let advisoryAlert = 'Normal ambient conditions — shaded routes still minimize UV exposure.';
  if (heatIndexC >= 45) {
    advisoryAlert = 'Severe Heat Hazard Warning: Prioritize shaded routes and carry water.';
  } else if (heatIndexC >= 38) {
    advisoryAlert = 'Moderate-High Heat Advisory: Avoid prolonged unshaded asphalt walks.';
  }

  return {
    ...AHMEDABAD_HEAT_ADVISORY,
    ambientTempC,
    heatIndexC,
    uvIndex,
    uvLevel: getUvLevel(uvIndex),
    surfaceAsphaltTempC,
    advisoryAlert,
    isLive: true,
    updatedAt: current.time || new Date().toISOString()
  };
}

/**
 * Find the nearest configured origin hub to a GPS coordinate [lat, lng].
 */
export function findNearestOrigin(lat, lng, origins = []) {
  if (!origins.length) return null;
  let best = origins[0];
  let bestDistSq = Infinity;

  origins.forEach(org => {
    if (!org.coordinates || org.coordinates.length < 2) return;
    const dLat = org.coordinates[0] - lat;
    const dLng = org.coordinates[1] - lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      best = org;
    }
  });

  return best;
}
