import { INITIAL_HOTSPOTS } from '../data/ahmedabadData';
import { calculateHotspotPriority } from './heatCalculations';

export const SCENARIOS_STORAGE_KEY = 'shaderoute_investment_scenarios_v1';

/**
 * Load persisted investment scenarios from browser LocalStorage.
 */
export function loadSavedScenarios() {
  try {
    const stored = localStorage.getItem(SCENARIOS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (e) {
    console.warn('Failed to parse localStorage scenarios', e);
    return {};
  }
}

/**
 * Persist investment scenarios map to browser LocalStorage.
 */
export function persistSavedScenarios(scenarios) {
  try {
    if (!scenarios || Object.keys(scenarios).length === 0) {
      localStorage.removeItem(SCENARIOS_STORAGE_KEY);
    } else {
      localStorage.setItem(SCENARIOS_STORAGE_KEY, JSON.stringify(scenarios));
    }
  } catch (e) {
    console.error('Failed to save scenarios to localStorage', e);
  }
}

/**
 * Merge saved simulator scenarios onto baseline hotspots and compute priority metrics.
 */
export function getComputedHotspots(savedScenarios = {}) {
  return INITIAL_HOTSPOTS.map(hs => {
    const scenario = savedScenarios[hs.id];
    if (scenario) {
      return {
        ...hs,
        shadePercentage: scenario.projectedShadePercentage,
        isProjected: true,
        scenarioDetails: scenario,
        ...calculateHotspotPriority({
          ...hs,
          shadePercentage: scenario.projectedShadePercentage
        })
      };
    }
    return calculateHotspotPriority(hs);
  });
}

/**
 * Map a hotspot's recommendedIntervention label to a simulator intervention key.
 */
export function getDefaultInterventionKey(hotspot) {
  if (!hotspot) return 'both';
  const rec = (hotspot.recommendedIntervention || '').toLowerCase();
  if (rec.includes('both') || rec.includes('hybrid')) return 'both';
  if (rec.includes('tree')) return 'trees';
  if (rec.includes('shelter') || rec.includes('canopy')) return 'shelter';
  return (hotspot.interventionsSupported && hotspot.interventionsSupported[0]) || 'both';
}

/**
 * Default shade boost percentage for an intervention type.
 */
export function getInterventionDefaultBoost(interventionKey) {
  if (interventionKey === 'trees') return 35;
  if (interventionKey === 'shelter') return 45;
  return 60;
}
