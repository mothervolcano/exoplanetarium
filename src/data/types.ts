/**
 * Represents an exoplanet with its key properties
 */
export interface Exoplanet {
  /** Planet name */
  name: string;

  /** Distance from Earth in light years */
  distanceFromEarth: number;

  /** Planet radius in Earth radii */
  radius: number;

  /** Planet mass in Earth masses (optional) */
  mass?: number;

  /** Orbital period in days (optional) */
  orbitalPeriod?: number;

  /** Discovery method (e.g., Transit, Radial Velocity) */
  discoveryMethod?: string;

  /** Year of discovery */
  discoveryYear?: number;

  /** Host star name */
  hostStar?: string;

  /** Any additional properties from the CSV */
  [key: string]: string | number | undefined;
}

/**
 * Represents a planet's position and visual properties in the viewport
 */
export interface PlanetRenderData {
  planet: Exoplanet;
  x: number;
  y: number;
  displayRadius: number;
  isVisible: boolean;
}
