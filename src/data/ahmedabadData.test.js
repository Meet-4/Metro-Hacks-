import { describe, it, expect } from 'vitest';
import {
  AHMEDABAD_METRO_STATIONS,
  COMMUTER_ORIGINS,
  SAMPLE_ROUTES,
  INITIAL_HOTSPOTS,
  AHMEDABAD_HEAT_ADVISORY
} from './ahmedabadData';

describe('Ahmedabad Metro Dataset Integrity', () => {
  it('contains at least 5 recognized Ahmedabad Metro stations', () => {
    expect(AHMEDABAD_METRO_STATIONS.length).toBeGreaterThanOrEqual(5);
    const stationNames = AHMEDABAD_METRO_STATIONS.map(s => s.name);
    expect(stationNames).toContain('Old High Court');
    expect(stationNames).toContain('Kalupur (Ahmedabad Junction)');
    expect(stationNames).toContain('Thaltej');
    expect(stationNames).toContain('Vastral Gam');
  });

  it('every station has valid Ahmedabad geographic coordinates', () => {
    AHMEDABAD_METRO_STATIONS.forEach(stn => {
      expect(stn.coordinates).toHaveLength(2);
      const [lat, lng] = stn.coordinates;
      expect(lat).toBeGreaterThan(22.9);
      expect(lat).toBeLessThan(23.2);
      expect(lng).toBeGreaterThan(72.4);
      expect(lng).toBeLessThan(72.7);
    });
  });

  it('contains commuter origins with valid station references', () => {
    expect(COMMUTER_ORIGINS.length).toBeGreaterThanOrEqual(5);
    COMMUTER_ORIGINS.forEach(origin => {
      expect(origin.name).toBeDefined();
      expect(origin.targetStationId).toBeDefined();
      const stationExists = AHMEDABAD_METRO_STATIONS.some(s => s.id === origin.targetStationId);
      expect(stationExists).toBe(true);
    });
  });

  it('every sample route bundle has fastest and shaded routes with valid segments', () => {
    expect(SAMPLE_ROUTES.length).toBeGreaterThanOrEqual(4);
    SAMPLE_ROUTES.forEach(bundle => {
      expect(bundle.routes).toBeDefined();
      expect(bundle.routes.fastest).toBeDefined();
      expect(bundle.routes.shaded).toBeDefined();

      ['fastest', 'shaded'].forEach(type => {
        const route = bundle.routes[type];
        expect(route.segments.length).toBeGreaterThan(0);
        route.segments.forEach(seg => {
          expect(seg.length).toBeGreaterThan(0);
          expect(seg.shadeFraction).toBeGreaterThanOrEqual(0);
          expect(seg.shadeFraction).toBeLessThanOrEqual(1);
          expect(seg.exposureMultiplier).toBeGreaterThanOrEqual(0.8);
          expect(seg.pathCoords.length).toBeGreaterThanOrEqual(2);
        });
      });
    });
  });

  it('contains at least 8 evaluated hotspots with complete scoring metrics', () => {
    expect(INITIAL_HOTSPOTS.length).toBeGreaterThanOrEqual(8);
    INITIAL_HOTSPOTS.forEach(hs => {
      expect(hs.id).toBeDefined();
      expect(hs.name).toBeDefined();
      expect(hs.metroStationId).toBeDefined();
      expect(hs.segmentLength).toBeGreaterThan(0);
      expect(hs.shadePercentage).toBeGreaterThanOrEqual(0);
      expect(hs.shadePercentage).toBeLessThanOrEqual(100);
      expect(hs.pedestrianFootfall).toBeGreaterThanOrEqual(0);
      expect(hs.pedestrianFootfall).toBeLessThanOrEqual(100);
      expect(hs.vulnerabilityScore).toBeGreaterThanOrEqual(0);
      expect(hs.vulnerabilityScore).toBeLessThanOrEqual(100);
      expect(hs.feasibilityScore).toBeGreaterThanOrEqual(0);
      expect(hs.feasibilityScore).toBeLessThanOrEqual(100);
      expect(hs.recommendedIntervention).toBeDefined();
    });
  });

  it('has comprehensive Ahmedabad Heat Action Plan advisory data', () => {
    expect(AHMEDABAD_HEAT_ADVISORY.ambientTempC).toBeGreaterThan(40);
    expect(AHMEDABAD_HEAT_ADVISORY.guidelines.length).toBeGreaterThanOrEqual(4);
  });
});
