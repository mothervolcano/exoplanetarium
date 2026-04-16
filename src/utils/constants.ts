/**
 * Configuration constants for the exoplanetarium visualization
 */

/** Pixels per light year for distance scaling */
export const PIXELS_PER_LIGHT_YEAR = 200;

/** Minimum planet radius in pixels */
export const MIN_PLANET_RADIUS = 8;

/** Maximum planet radius in pixels */
export const MAX_PLANET_RADIUS = 800;

/** Canvas height in pixels */
export const CANVAS_HEIGHT = window.innerHeight;

/** Viewport rendering buffer (render planets this many pixels outside viewport) */
export const VIEWPORT_BUFFER = 500;

/** Default planet color */
export const DEFAULT_PLANET_COLOR = '#8b5cf6';

/** Planet hover color */
export const HOVER_PLANET_COLOR = '#a78bfa';
