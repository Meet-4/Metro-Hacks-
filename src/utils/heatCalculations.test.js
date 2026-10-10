import { describe, it, expect } from 'vitest';
import {
  calculateTotalDistance,
  calculateExposedDistance,
  calculateShadedDistance,
  calculateOverallShadePercentage,
  calculateHeatBurden,
  calculateWalkingTimeMinutes,
  calculateRouteScore,
  calculateHotspotPriority,
  calculateProjectedScenario,
  getSegmentColor
} from './heatCalculations';

describe('Heat Calculations Engine', () => {
  const sampleSegments = [
    { length: 200, shadeFraction: 0.2, exposureMultiplier: 1.5 },
    { length: 300, shadeFraction: 0.8, exposureMultiplier: 1.0 },
    { length: 100, shadeFraction: 0.5, exposureMultiplier: 1.2 },
  ];

  it('calculates total physical distance accurately', () => {
    expect(calculateTotalDistance(sampleSegments)).toBe(600);
    expect(calculateTotalDistance([])).toBe(0);
    expect(calculateTotalDistance(null)).toBe(0);
  });

  it('calculates exposed distance using sum(segment.length * (1 - shadeFraction))', () => {
    // Seg 1: 200 * 0.8 = 160
    // Seg 2: 300 * 0.2 = 60
    // Seg 3: 100 * 0.5 = 50
    // Total = 270
    expect(calculateExposedDistance(sampleSegments)).toBe(270);
    expect(calculateExposedDistance([])).toBe(0);
  });

  it('calculates shaded distance using sum(segment.length * shadeFraction)', () => {
    // Seg 1: 200 * 0.2 = 40
    // Seg 2: 300 * 0.8 = 240
    // Seg 3: 100 * 0.5 = 50
    // Total = 330
    expect(calculateShadedDistance(sampleSegments)).toBe(330);
  });

  it('calculates overall shade percentage as an integer percentage', () => {
    // 330 / 600 = 55%
    expect(calculateOverallShadePercentage(sampleSegments)).toBe(55);
    expect(calculateOverallShadePercentage([])).toBe(0);
  });

  it('calculates cumulative heat burden using sum(length * (1 - shadeFraction) * multiplier)', () => {
    // Seg 1: 200 * 0.8 * 1.5 = 240
    // Seg 2: 300 * 0.2 * 1.0 = 60
    // Seg 3: 100 * 0.5 * 1.2 = 60
    // Total = 360
    expect(calculateHeatBurden(sampleSegments)).toBe(360);
    expect(calculateHeatBurden([])).toBe(0);
  });

  it('calculates estimated walking time with summer heat pace adjustment', () => {
    const time = calculateWalkingTimeMinutes(sampleSegments);
    expect(time).toBeGreaterThan(0);
    // At ~1.2 m/s, 600m is ~500 seconds (~8.3 mins)
    expect(time).toBeGreaterThan(7);
    expect(time).toBeLessThan(12);
  });

  it('combines walking time and heat burden in routeScore per preference', () => {
    const testRoute = { segments: sampleSegments };
    const shadedScore = calculateRouteScore(testRoute, 'shaded');
    const fastestScore = calculateRouteScore(testRoute, 'fastest');

    expect(shadedScore).toHaveProperty('rawScore');
    expect(shadedScore).toHaveProperty('exposedDistance', 270);
    expect(shadedScore).toHaveProperty('shadedDistance', 330);
    expect(shadedScore).toHaveProperty('shadePercentage', 55);
    expect(fastestScore.preference).toBe('fastest');
    expect(shadedScore.preference).toBe('shaded');
  });

  describe('Municipal Priority Multi-Criteria Formula', () => {
    it('calculates priority strictly: 0.40*Exposure + 0.30*Footfall + 0.20*Vulnerability + 0.10*Feasibility', () => {
      const hotspot = {
        name: 'Test Corridor',
        shadePercentage: 20, // Exposure = 100 - 20 = 80
        pedestrianFootfall: 90,
        vulnerabilityScore: 80,
        feasibilityScore: 70,
        segmentLength: 500
      };

      // Expected:
      // 0.40 * 80 = 32
      // 0.30 * 90 = 27
      // 0.20 * 80 = 16
      // 0.10 * 70 = 7
      // Total = 32 + 27 + 16 + 7 = 82
      const result = calculateHotspotPriority(hotspot);
      expect(result.exposureScore).toBe(80);
      expect(result.priorityScore).toBe(82);
      expect(result.priorityCategory).toBe('High Priority');
      expect(result.exposedDistance).toBe(400); // 500 * (1 - 0.20)
    });

    it('assigns correct priority categories based on score thresholds', () => {
      const high = calculateHotspotPriority({ shadePercentage: 10, pedestrianFootfall: 80, vulnerabilityScore: 80, feasibilityScore: 80 });
      expect(high.priorityScore).toBeGreaterThanOrEqual(75);
      expect(high.priorityCategory).toBe('High Priority');

      const medium = calculateHotspotPriority({ shadePercentage: 45, pedestrianFootfall: 60, vulnerabilityScore: 60, feasibilityScore: 60 });
      expect(medium.priorityScore).toBeGreaterThanOrEqual(55);
      expect(medium.priorityScore).toBeLessThan(75);
      expect(medium.priorityCategory).toBe('Medium Priority');

      const low = calculateHotspotPriority({ shadePercentage: 80, pedestrianFootfall: 30, vulnerabilityScore: 30, feasibilityScore: 30 });
      expect(low.priorityScore).toBeLessThan(55);
      expect(low.priorityCategory).toBe('Low');
    });
  });

  describe('Investment Simulator Scenarios', () => {
    const baseHotspot = {
      name: 'Sim Test',
      segmentLength: 400,
      shadePercentage: 20,
      pedestrianFootfall: 85,
      vulnerabilityScore: 80,
      feasibilityScore: 75
    };

    it('recalculates projected shade and avoided exposed meters for Tree Planting', () => {
      const sim = calculateProjectedScenario(baseHotspot, 'trees', 300000);
      expect(sim.shadeBoost).toBe(35);
      expect(sim.projectedShadePercentage).toBe(55);
      expect(sim.projectedPriorityScore).toBeLessThan(sim.baseline.priorityScore);
      expect(sim.avoidedExposedMeters).toBeGreaterThan(0);
      expect(sim.isProjected).toBe(true);
    });

    it('recalculates with custom slider shade improvement', () => {
      const sim = calculateProjectedScenario(baseHotspot, 'both', 500000, 60);
      expect(sim.shadeBoost).toBe(60);
      expect(sim.projectedShadePercentage).toBe(80);
      // Avoided exposure = baseline exposed (320m) - projected exposed (80m) = 240m
      expect(sim.avoidedExposedMeters).toBe(240);
      expect(sim.scoreReduction).toBeGreaterThan(0);
    });
  });

  describe('Color Coding', () => {
    it('returns green for >=65% shade, amber for 35-65%, and red for <35%', () => {
      expect(getSegmentColor(0.85)).toBe('#10B981');
      expect(getSegmentColor(0.65)).toBe('#10B981');
      expect(getSegmentColor(0.50)).toBe('#D97706');
      expect(getSegmentColor(0.35)).toBe('#D97706');
      expect(getSegmentColor(0.20)).toBe('#DC2626');
      expect(getSegmentColor(0.0)).toBe('#DC2626');
    });
  });
});
