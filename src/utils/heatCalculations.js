/**
 * ShadeRoute — Heat Scoring & Urban Climate Calculations Engine
 * 
 * Reusable mathematical utilities strictly matching the project specification:
 * - exposedDistance = sum(segment.length * (1 - segment.shadeFraction))
 * - heatBurden = sum(segment.length * (1 - segment.shadeFraction) * segment.exposureMultiplier)
 * - routeScore combines walking time and heat burden according to preference
 * - Priority = 0.40 * exposureScore + 0.30 * footfallScore + 0.20 * vulnerabilityScore + 0.10 * feasibilityScore
 */

// Average walking speed under summer heat in Ahmedabad (~1.2 m/s = 4.3 km/h)
export const AVERAGE_WALKING_SPEED_MPS = 1.2;

/**
 * Calculate total physical distance in meters for a route
 */
export function calculateTotalDistance(segments) {
  if (!segments || segments.length === 0) return 0;
  return segments.reduce((acc, seg) => acc + (seg.length || 0), 0);
}

/**
 * Calculate total unshaded / exposed distance in meters
 * exposedDistance = sum(segment.length * (1 - segment.shadeFraction))
 */
export function calculateExposedDistance(segments) {
  if (!segments || segments.length === 0) return 0;
  return segments.reduce((acc, seg) => {
    const fraction = Math.max(0, Math.min(1, seg.shadeFraction || 0));
    return acc + (seg.length * (1 - fraction));
  }, 0);
}

/**
 * Calculate shaded distance in meters
 */
export function calculateShadedDistance(segments) {
  if (!segments || segments.length === 0) return 0;
  return segments.reduce((acc, seg) => {
    const fraction = Math.max(0, Math.min(1, seg.shadeFraction || 0));
    return acc + (seg.length * fraction);
  }, 0);
}

/**
 * Calculate overall shade percentage (0 - 100%)
 */
export function calculateOverallShadePercentage(segments) {
  const total = calculateTotalDistance(segments);
  if (total === 0) return 0;
  const shaded = calculateShadedDistance(segments);
  return Math.round((shaded / total) * 100);
}

/**
 * Calculate cumulative heat burden score
 * heatBurden = sum(segment.length * (1 - segment.shadeFraction) * segment.exposureMultiplier)
 */
export function calculateHeatBurden(segments) {
  if (!segments || segments.length === 0) return 0;
  const burden = segments.reduce((acc, seg) => {
    const fraction = Math.max(0, Math.min(1, seg.shadeFraction || 0));
    const multiplier = seg.exposureMultiplier || 1.0;
    return acc + (seg.length * (1 - fraction) * multiplier);
  }, 0);
  return Math.round(burden);
}

/**
 * Estimate walking duration in minutes.
 * In unshaded sections, high radiant heat induces a slight micro-fatigue slowdown (+12%).
 */
export function calculateWalkingTimeMinutes(segments) {
  if (!segments || segments.length === 0) return 0;
  let totalSeconds = 0;
  segments.forEach(seg => {
    const fraction = Math.max(0, Math.min(1, seg.shadeFraction || 0));
    // Heat fatigue factor: walking in direct sun takes ~12% longer due to heat exhaustion
    const heatPaceFactor = 1 + ((1 - fraction) * 0.12);
    const speed = AVERAGE_WALKING_SPEED_MPS / heatPaceFactor;
    totalSeconds += (seg.length / speed);
  });
  return Math.round((totalSeconds / 60) * 10) / 10;
}

/**
 * Route scoring function:
 * Combines walking time and heat burden according to user's selected preference:
 * - 'fastest': heavily weights minimizing time (80% time, 20% heat)
 * - 'shaded': heavily weights minimizing heat burden while bounding detour (25% time, 75% heat)
 * 
 * Lower score is better (lower friction/penalty).
 * Normalized to a 0-100 composite index.
 */
export function calculateRouteScore(route, preference = 'shaded') {
  const segments = route.segments || [];
  const distance = calculateTotalDistance(segments);
  const exposed = calculateExposedDistance(segments);
  const heatBurden = calculateHeatBurden(segments);
  const timeMinutes = calculateWalkingTimeMinutes(segments);

  // Normalize heat burden against typical 1km threshold (~1200 max)
  const normalizedHeat = Math.min(100, (heatBurden / 1000) * 100);
  // Normalize time against typical 15-minute last-mile walk
  const normalizedTime = Math.min(100, (timeMinutes / 12) * 100);

  let compositeScore = 0;
  if (preference === 'fastest') {
    // Prioritize minimizing time
    compositeScore = (0.75 * normalizedTime) + (0.25 * normalizedHeat);
  } else {
    // Prioritize minimizing heat exposure
    compositeScore = (0.20 * normalizedTime) + (0.80 * normalizedHeat);
  }

  return {
    rawScore: Math.round(compositeScore * 10) / 10,
    distance,
    exposedDistance: Math.round(exposed),
    shadedDistance: Math.round(distance - exposed),
    shadePercentage: calculateOverallShadePercentage(segments),
    heatBurden,
    timeMinutes,
    preference
  };
}

/**
 * City Infrastructure Priority transparent scoring model:
 * Priority = 0.40 * exposureScore + 0.30 * footfallScore + 0.20 * vulnerabilityScore + 0.10 * feasibilityScore
 * 
 * All inputs are normalized to 0-100 before calculation.
 * exposureScore = 100 - shadePercentage
 */
export function calculateHotspotPriority(hotspot) {
  const shadePct = Math.max(0, Math.min(100, hotspot.shadePercentage || 0));
  const exposureScore = 100 - shadePct;
  const footfallScore = Math.max(0, Math.min(100, hotspot.pedestrianFootfall || 0));
  const vulnerabilityScore = Math.max(0, Math.min(100, hotspot.vulnerabilityScore || 0));
  const feasibilityScore = Math.max(0, Math.min(100, hotspot.feasibilityScore || 0));

  const priorityScore = (0.40 * exposureScore) +
                        (0.30 * footfallScore) +
                        (0.20 * vulnerabilityScore) +
                        (0.10 * feasibilityScore);

  const roundedPriority = Math.round(priorityScore * 10) / 10;

  let priorityCategory = 'Low';
  let badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';
  let dotColor = 'bg-emerald-500';

  if (roundedPriority >= 75) {
    priorityCategory = 'High Priority';
    badgeColor = 'bg-red-100 text-red-800 border-red-300';
    dotColor = 'bg-red-500';
  } else if (roundedPriority >= 55) {
    priorityCategory = 'Medium Priority';
    badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
    dotColor = 'bg-amber-500';
  }

  const exposedDistance = Math.round((hotspot.segmentLength || 300) * (1 - (shadePct / 100)));

  return {
    ...hotspot,
    exposureScore: Math.round(exposureScore * 10) / 10,
    footfallScore,
    vulnerabilityScore,
    feasibilityScore,
    priorityScore: roundedPriority,
    priorityCategory,
    badgeColor,
    dotColor,
    exposedDistance
  };
}

/**
 * Investment Simulator Calculations:
 * Recalculates projected shade, exposed distance, and updated priority score
 * for what-if infrastructure scenarios.
 */
export function calculateProjectedScenario(hotspot, proposedIntervention, budgetAmount, customShadeImprovement) {
  const baseline = calculateHotspotPriority(hotspot);

  // Default shade boost based on intervention if custom is not provided
  let shadeBoost = 0;
  if (customShadeImprovement !== undefined && customShadeImprovement !== null) {
    shadeBoost = Number(customShadeImprovement);
  } else {
    if (proposedIntervention === 'trees') {
      shadeBoost = 35; // Mature tree canopy offers ~35% shade boost
    } else if (proposedIntervention === 'shelter') {
      shadeBoost = 45; // Tension fabric/canopy offers ~45% shade boost
    } else if (proposedIntervention === 'both') {
      shadeBoost = 60; // Hybrid provides comprehensive ~60% boost
    }
  }

  const projectedShadePercentage = Math.min(95, Math.round(baseline.shadePercentage + shadeBoost));
  const projectedExposedDistance = Math.round(baseline.segmentLength * (1 - (projectedShadePercentage / 100)));
  const avoidedExposedMeters = Math.max(0, baseline.exposedDistance - projectedExposedDistance);

  // Recalculate priority with new projected exposure
  const projectedHotspot = {
    ...hotspot,
    shadePercentage: projectedShadePercentage,
  };

  const projectedMetrics = calculateHotspotPriority(projectedHotspot);

  return {
    baseline,
    proposedIntervention,
    budgetAmount: Number(budgetAmount),
    shadeBoost,
    projectedShadePercentage,
    projectedExposedDistance,
    avoidedExposedMeters,
    projectedPriorityScore: projectedMetrics.priorityScore,
    projectedPriorityCategory: projectedMetrics.priorityCategory,
    scoreReduction: Math.round((baseline.priorityScore - projectedMetrics.priorityScore) * 10) / 10,
    isProjected: true
  };
}

/**
 * Segment Color Coding:
 * - Green (>65% shade, low exposure)
 * - Amber (35-65% shade, moderate exposure)
 * - Red (<35% shade, high exposure/hazard)
 */
export function getSegmentColor(shadeFraction) {
  if (shadeFraction >= 0.65) return '#10B981'; // Green
  if (shadeFraction >= 0.35) return '#D97706'; // Amber
  return '#DC2626'; // Red
}

