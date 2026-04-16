import type { ScaleLinear, ScaleLogarithmic } from 'd3';

const NS = 'http://www.w3.org/2000/svg';
const TICK_LENGTH = 6;
const AXIS_COLOR = 'rgba(255, 255, 255, 0.15)';
const GRID_COLOR = 'rgba(255, 255, 255, 0.06)';
const LABEL_COLOR = 'rgba(255, 255, 255, 0.5)';
const FONT = "11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const X_AXIS_BOTTOM_MARGIN = 30;

/**
 * Generates ticks at 1, 2, 3, ..., 9 subdivisions of each power of 10
 * within the given domain. E.g. 0.01, 0.02, ..., 0.1, 0.2, ..., 1, 2, ..., 10, ...
 */
export function logTicks(domain: [number, number]): number[] {
  const [min, max] = domain;
  const startPow = Math.floor(Math.log10(min));
  const endPow = Math.ceil(Math.log10(max));

  const ticks: number[] = [];
  for (let p = startPow; p <= endPow; p++) {
    const base = Math.pow(10, p);
    for (let m = 1; m <= 9; m++) {
      const value = base * m;
      if (value >= min && value <= max) {
        ticks.push(value);
      }
    }
  }
  return ticks;
}

/**
 * Renders grid lines and x-axis ticks into the main scrollable SVG.
 */
export class AxesRenderer {
  private gridGroup: SVGGElement;
  private xAxisGroup: SVGGElement;

  constructor(private svg: SVGSVGElement) {
    this.gridGroup = document.createElementNS(NS, 'g');
    this.gridGroup.setAttribute('class', 'grid');

    this.xAxisGroup = document.createElementNS(NS, 'g');
    this.xAxisGroup.setAttribute('class', 'x-axis');

    // Insert before any planet content so grid is behind
    this.svg.prepend(this.xAxisGroup);
    this.svg.prepend(this.gridGroup);
  }

  render(
    distanceScale: ScaleLinear<number, number>,
    massScale: ScaleLogarithmic<number, number>,
    svgWidth: number,
    svgHeight: number,
  ): void {
    this.gridGroup.innerHTML = '';
    this.xAxisGroup.innerHTML = '';

    this.renderXGrid(distanceScale, svgHeight);
    this.renderYGrid(massScale, svgWidth);
    this.renderXAxisTicks(distanceScale, svgHeight);
  }

  private renderXGrid(
    scale: ScaleLinear<number, number>,
    height: number,
  ): void {
    const ticks = scale.ticks();

    for (const tick of ticks) {
      const x = scale(tick);
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', String(x));
      line.setAttribute('y1', '0');
      line.setAttribute('x2', String(x));
      line.setAttribute('y2', String(height));
      line.setAttribute('stroke', GRID_COLOR);
      line.setAttribute('stroke-width', '1');
      this.gridGroup.appendChild(line);
    }
  }

  private renderYGrid(
    scale: ScaleLogarithmic<number, number>,
    width: number,
  ): void {
    const ticks = logTicks(scale.domain() as [number, number]);

    for (const tick of ticks) {
      const y = scale(tick);
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', '0');
      line.setAttribute('y1', String(y));
      line.setAttribute('x2', String(width));
      line.setAttribute('y2', String(y));
      line.setAttribute('stroke', GRID_COLOR);
      line.setAttribute('stroke-width', '1');
      this.gridGroup.appendChild(line);
    }
  }

  private renderXAxisTicks(
    scale: ScaleLinear<number, number>,
    height: number,
  ): void {
    const ticks = scale.ticks();
    const y = height - X_AXIS_BOTTOM_MARGIN;

    // Axis line
    const [rangeMin, rangeMax] = scale.range();
    const axisLine = document.createElementNS(NS, 'line');
    axisLine.setAttribute('x1', String(rangeMin));
    axisLine.setAttribute('y1', String(y));
    axisLine.setAttribute('x2', String(rangeMax));
    axisLine.setAttribute('y2', String(y));
    axisLine.setAttribute('stroke', AXIS_COLOR);
    axisLine.setAttribute('stroke-width', '1');
    this.xAxisGroup.appendChild(axisLine);

    for (const tick of ticks) {
      const x = scale(tick);

      // Tick mark
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', String(x));
      line.setAttribute('y1', String(y));
      line.setAttribute('x2', String(x));
      line.setAttribute('y2', String(y + TICK_LENGTH));
      line.setAttribute('stroke', AXIS_COLOR);
      line.setAttribute('stroke-width', '1');
      this.xAxisGroup.appendChild(line);

      // Label
      const label = document.createElementNS(NS, 'text');
      label.setAttribute('x', String(x));
      label.setAttribute('y', String(y + TICK_LENGTH + 14));
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('fill', LABEL_COLOR);
      label.setAttribute('font', FONT);
      label.textContent = formatDistance(tick);
      this.xAxisGroup.appendChild(label);
    }

    // Axis label
    const axisLabel = document.createElementNS(NS, 'text');
    const midX = (rangeMin + rangeMax) / 2;
    axisLabel.setAttribute('x', String(midX));
    axisLabel.setAttribute('y', String(y + TICK_LENGTH + 28));
    axisLabel.setAttribute('text-anchor', 'middle');
    axisLabel.setAttribute('fill', LABEL_COLOR);
    axisLabel.setAttribute('font', FONT);
    axisLabel.textContent = 'Distance from Earth (light years)';
    this.xAxisGroup.appendChild(axisLabel);
  }
}

function formatDistance(ly: number): string {
  if (ly >= 1000) return `${(ly / 1000).toFixed(ly >= 10000 ? 0 : 1)}k`;
  return String(Math.round(ly));
}

/**
 * Formats mass tick values for the fixed y-axis overlay.
 */
export function formatMass(mass: number): string {
  if (mass >= 1000) return `${(mass / 1000).toFixed(mass >= 10000 ? 0 : 1)}k`;
  if (mass >= 100) return String(Math.round(mass));
  if (mass >= 1) return mass.toFixed(1);
  return mass.toPrecision(2);
}
