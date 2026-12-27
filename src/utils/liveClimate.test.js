import { describe, it, expect } from 'vitest';
import { getUvLevel, calculateSolarElevation, findNearestOrigin } from './liveClimate';
import { getComputedHotspots, getDefaultInterventionKey } from './scenarios';
import { COMMUTER_ORIGINS, INITIAL_HOTSPOTS } from '../data/ahmedabadData';

describe('Live Climate & Geolocation Utilities', () => {
  it('classifies UV index levels accurately', () => {
    expect(getUvLevel(1)).toBe('Low');
    expect(getUvLevel(4)).toBe('Moderate');
    expect(getUvLevel(6)).toBe('High');
    expect(getUvLevel(9)).toBe('Very High');
    expect(getUvLevel(11)).toBe('Extreme (Purple Alert)');
  });

  it('computes positive solar elevation during Ahmedabad midday and negative at midnight', () => {
    // Ahmedabad UTC+5:30 -> 07:00 UTC is 12:30 PM IST
    const middayUtc = new Date(Date.UTC(2026, 4, 15, 7, 0, 0));
    const midnightUtc = new Date(Date.UTC(2026, 4, 15, 18, 30, 0));

    expect(calculateSolarElevation(23.0225, 72.5714, middayUtc)).toBeGreaterThan(60);
    expect(calculateSolarElevation(23.0225, 72.5714, midnightUtc)).toBeLessThan(0);
  });

  it('finds the nearest commuter origin hub from GPS coordinates', () => {
    // Near Kalupur / Relief Road
    const nearKalupur = findNearestOrigin(23.028, 72.591, COMMUTER_ORIGINS);
    expect(nearKalupur.id).toBe('relief-road-bazaar');

    // Near Gujarat University
    const nearUniv = findNearestOrigin(23.037, 72.546, COMMUTER_ORIGINS);
    expect(nearUniv.id).toBe('gujarat-university');
  });
});

describe('Scenario Synchronization Helpers', () => {
  it('merges persisted scenarios into computed hotspots', () => {
    const targetId = INITIAL_HOTSPOTS[0].id;
    const merged = getComputedHotspots({
      [targetId]: { projectedShadePercentage: 75 }
    });
    const updated = merged.find(h => h.id === targetId);
    expect(updated.shadePercentage).toBe(75);
    expect(updated.isProjected).toBe(true);
  });

  it('maps hotspot recommendedIntervention strings to intervention keys', () => {
    expect(getDefaultInterventionKey({ recommendedIntervention: 'Both (Hybrid Urban Canopy)' })).toBe('both');
    expect(getDefaultInterventionKey({ recommendedIntervention: 'Tree Planting (Native Neem/Peepal)' })).toBe('trees');
    expect(getDefaultInterventionKey({ recommendedIntervention: 'Shade Canopy / Tension Shelter' })).toBe('shelter');
  });
});
