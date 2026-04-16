import { json } from 'd3';
import type { Exoplanet } from './types';

interface ExoplanetJSON {
  name: string;
  planet_status: string;
  mass: number;
  radius: number;
  orbital_period: string;
  semi_major_axis: string;
  discovered: string;
  updated: string;
  star_name: string;
  star_distance: number;
  star_mass: string;
  star_radius: string;
  star_planets: string[];
}

/**
 * Loads and parses the exoplanet JSON data
 * @param jsonPath - Path to the JSON file
 * @returns Promise resolving to array of Exoplanet objects
 */
export async function loadExoplanetData(jsonPath: string): Promise<Exoplanet[]> {
  try {
    const data = await json<ExoplanetJSON[]>(jsonPath);

    if (!data) {
      throw new Error('No data loaded from JSON file');
    }

    // Map JSON objects to Exoplanet objects
    const exoplanets: Exoplanet[] = data.map((planet) => ({
      name: planet.name || 'Unknown',
      distanceFromEarth: planet.star_distance || 0,
      radius: planet.radius || 1, // Default to 1 Earth radius if 0 or missing
      mass: planet.mass || undefined,
      orbitalPeriod: planet.orbital_period ? parseFloat(planet.orbital_period) : undefined,
      discoveryYear: planet.discovered ? parseInt(planet.discovered) : undefined,
      hostStar: planet.star_name || undefined,
      discoveryMethod: undefined, // Not available in this dataset
    }));

    // Filter out planets with invalid distance, radius, or mass data
    return exoplanets.filter(
      (planet) =>
        planet.distanceFromEarth > 0 &&
        !isNaN(planet.distanceFromEarth) &&
        planet.radius > 0 &&
        planet.mass != null &&
        planet.mass > 0
    );
  } catch (error) {
    console.error('Error loading exoplanet data:', error);
    throw error;
  }
}

/**
 * Sorts exoplanets by distance from Earth
 * @param exoplanets - Array of exoplanets
 * @returns Sorted array
 */
export function sortByDistance(exoplanets: Exoplanet[]): Exoplanet[] {
  return [...exoplanets].sort((a, b) => a.distanceFromEarth - b.distanceFromEarth);
}
