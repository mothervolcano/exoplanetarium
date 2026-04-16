import { scaleLinear, scaleLog } from 'd3';
import type { Exoplanet } from '../data/types';
import { PIXELS_PER_LIGHT_YEAR, MIN_PLANET_RADIUS, MAX_PLANET_RADIUS } from '../utils/constants';

/**
 * Creates a scale for converting distance to x-position
 * SVG has no width limits, so we use the full pixel scale
 * @param maxDistance - Maximum distance in light years
 * @returns D3 scale function
 */
export function createDistanceScale(maxDistance: number) {
  return scaleLinear()
    .domain([0, maxDistance])
    .range([0, maxDistance * PIXELS_PER_LIGHT_YEAR]);
}

/**
 * Creates a linear scale for converting planet radius to display radius.
 */
export function createRadiusScale(exoplanets: Exoplanet[]) {
  const radii = exoplanets.map((p) => p.radius).filter((r) => r > 0);
  const minRadius = Math.min(...radii);
  const maxRadius = Math.max(...radii);

  return scaleLinear()
    .domain([minRadius, maxRadius])
    .range([MIN_PLANET_RADIUS, MAX_PLANET_RADIUS]);
}

/**
 * Creates a logarithmic scale for converting planet mass to y-position.
 * Lower mass at the top, higher mass at the bottom.
 * Range is fixed at 3x viewport height.
 */
export function createMassScale(exoplanets: Exoplanet[]) {
  const masses = exoplanets.map((p) => p.mass!).filter((m) => m > 0);
  const minMass = Math.min(...masses);
  const maxMass = Math.max(...masses);

  const totalHeight = window.innerHeight * 3;
  const padding = totalHeight * 0.02;

  return scaleLog()
    .domain([minMass, maxMass])
    .range([padding, totalHeight - padding]);
}

/**
 * Calculates the total SVG height (3x viewport height).
 */
export function calculateSVGHeight(): number {
  return window.innerHeight * 3;
}

/**
 * Calculates the total SVG width needed for all planets
 * SVG has no practical width limits
 * @param maxDistance - Maximum distance in light years
 * @returns Width in pixels
 */
export function calculateSVGWidth(maxDistance: number): number {
  return maxDistance * PIXELS_PER_LIGHT_YEAR + 200; // Extra padding at the end
}
