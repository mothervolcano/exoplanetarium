import type { PlanetRenderData } from '../data/types';
import { DEFAULT_PLANET_COLOR, HOVER_PLANET_COLOR } from '../utils/constants';

/**
 * Handles rendering planets to canvas with procedural generation
 */
export class PlanetRenderer {
  private hoveredPlanetName: string | null = null;

  constructor(private ctx: CanvasRenderingContext2D) {}

  /**
   * Sets which planet is currently hovered
   * @param planetName - Name of hovered planet or null
   */
  setHoveredPlanet(planetName: string | null): void {
    this.hoveredPlanetName = planetName;
  }

  /**
   * Clears the entire canvas
   */
  clear(): void {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
  }

  /**
   * Renders all visible planets
   * @param planets - Array of planet render data
   */
  renderPlanets(planets: PlanetRenderData[]): void {
    planets.forEach((data) => {
      this.renderPlanet(data);
    });
  }

  /**
   * Renders a single planet with procedural generation
   * @param data - Planet render data
   */
  private renderPlanet(data: PlanetRenderData): void {
    const { x, y, displayRadius, planet } = data;
    const isHovered = this.hoveredPlanetName === planet.name;

    // Base planet circle
    this.ctx.beginPath();
    this.ctx.arc(x, y, displayRadius, 0, Math.PI * 2);

    // Color varies based on hover state
    const baseColor = isHovered ? HOVER_PLANET_COLOR : DEFAULT_PLANET_COLOR;
    this.ctx.fillStyle = baseColor;
    this.ctx.fill();

    // Add subtle gradient for depth
    const gradient = this.ctx.createRadialGradient(
      x - displayRadius * 0.3,
      y - displayRadius * 0.3,
      0,
      x,
      y,
      displayRadius
    );

    gradient.addColorStop(0, this.lightenColor(baseColor, 40));
    gradient.addColorStop(1, baseColor);

    this.ctx.fillStyle = gradient;
    this.ctx.fill();

    // Add glow effect for hovered planets
    if (isHovered) {
      this.ctx.shadowBlur = 20;
      this.ctx.shadowColor = HOVER_PLANET_COLOR;
      this.ctx.strokeStyle = HOVER_PLANET_COLOR;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      this.ctx.shadowBlur = 0;
    }
  }

  /**
   * Utility to lighten a hex color
   * @param color - Hex color string
   * @param percent - Percentage to lighten
   * @returns Lightened color
   */
  private lightenColor(color: string, percent: number): string {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, ((num >> 16) & 0xff) + amt);
    const G = Math.min(255, ((num >> 8) & 0xff) + amt);
    const B = Math.min(255, (num & 0xff) + amt);
    return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`;
  }
}
