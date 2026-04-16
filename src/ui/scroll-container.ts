import type { ScaleLogarithmic } from 'd3';
import { formatMass, logTicks } from '../rendering/axes-renderer';

const Y_AXIS_WIDTH = 70;
const NS = 'http://www.w3.org/2000/svg';
const TICK_LENGTH = 6;
const AXIS_COLOR = 'rgba(255, 255, 255, 0.15)';
const LABEL_COLOR = 'rgba(255, 255, 255, 0.5)';
const FONT = "11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

/**
 * Custom element providing a scrollable container (both axes) with an embedded SVG.
 * Includes a fixed y-axis overlay on the left that updates on scroll.
 * Uses Shadow DOM for style encapsulation.
 */
export class ExoScrollContainer extends HTMLElement {
  private root: ShadowRoot;
  private container: HTMLDivElement;
  private svg: SVGSVGElement;
  private yAxisSvg: SVGSVGElement;
  private massScale: ScaleLogarithmic<number, number> | null = null;
  private onScrollCallback: ((scrollLeft: number) => void) | null = null;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
    this.root.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          height: 100%;
          position: relative;
        }
        .scroll-container {
          width: 100%;
          height: 100%;
          overflow: auto;
          position: relative;
        }
        svg.main {
          display: block;
        }
        .y-axis-overlay {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          width: ${Y_AXIS_WIDTH}px;
          pointer-events: none;
          background: linear-gradient(to right, rgba(10, 14, 39, 0.9) 70%, transparent);
          z-index: 1;
        }
      </style>
      <div class="scroll-container">
        <svg class="main" xmlns="${NS}"></svg>
      </div>
      <div class="y-axis-overlay">
        <svg class="y-axis" xmlns="${NS}" width="${Y_AXIS_WIDTH}" height="100%"></svg>
      </div>
    `;

    this.container = this.root.querySelector('.scroll-container')!;
    this.svg = this.root.querySelector('svg.main')!;
    this.yAxisSvg = this.root.querySelector('svg.y-axis')!;
    this.setupScrollListener();
  }

  setSVGSize(width: number, height: number): void {
    this.svg.setAttribute('width', String(width));
    this.svg.setAttribute('height', String(height));
  }

  scrollTo(x: number, y: number): void {
    this.container.scrollLeft = x;
    this.container.scrollTop = y;
  }

  onScroll(callback: (scrollLeft: number) => void): void {
    this.onScrollCallback = callback;
  }

  getScrollLeft(): number {
    return this.container.scrollLeft;
  }

  getSVG(): SVGSVGElement {
    return this.svg;
  }

  handleResize(): void {
    this.yAxisSvg.setAttribute('height', String(this.container.clientHeight));
    if (this.massScale) {
      this.updateYAxisTicks();
    }
  }

  /**
   * Sets the mass scale and renders the initial y-axis.
   */
  renderYAxis(massScale: ScaleLogarithmic<number, number>): void {
    this.massScale = massScale;
    this.yAxisSvg.setAttribute('height', String(this.container.clientHeight));
    this.updateYAxisTicks();
  }

  /**
   * Re-renders y-axis ticks offset by current vertical scroll position.
   */
  private updateYAxisTicks(): void {
    const scale = this.massScale!;
    const scrollTop = this.container.scrollTop;
    const viewHeight = this.container.clientHeight;

    this.yAxisSvg.innerHTML = '';

    const x = Y_AXIS_WIDTH - 1;

    // Axis line
    const axisLine = document.createElementNS(NS, 'line');
    axisLine.setAttribute('x1', String(x));
    axisLine.setAttribute('y1', '0');
    axisLine.setAttribute('x2', String(x));
    axisLine.setAttribute('y2', String(viewHeight));
    axisLine.setAttribute('stroke', AXIS_COLOR);
    axisLine.setAttribute('stroke-width', '1');
    this.yAxisSvg.appendChild(axisLine);

    const ticks = logTicks(scale.domain() as [number, number]);

    for (const tick of ticks) {
      const yData = scale(tick);
      const yScreen = yData - scrollTop;

      // Only render ticks visible in the viewport
      if (yScreen < -20 || yScreen > viewHeight + 20) continue;

      // Tick mark
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', String(x - TICK_LENGTH));
      line.setAttribute('y1', String(yScreen));
      line.setAttribute('x2', String(x));
      line.setAttribute('y2', String(yScreen));
      line.setAttribute('stroke', AXIS_COLOR);
      line.setAttribute('stroke-width', '1');
      this.yAxisSvg.appendChild(line);

      // Label
      const label = document.createElementNS(NS, 'text');
      label.setAttribute('x', String(x - TICK_LENGTH - 4));
      label.setAttribute('y', String(yScreen + 4));
      label.setAttribute('text-anchor', 'end');
      label.setAttribute('fill', LABEL_COLOR);
      label.setAttribute('font', FONT);
      label.textContent = formatMass(tick);
      this.yAxisSvg.appendChild(label);
    }

    // Axis title (rotated)
    const title = document.createElementNS(NS, 'text');
    title.setAttribute('x', String(-viewHeight / 2));
    title.setAttribute('y', '12');
    title.setAttribute('transform', 'rotate(-90)');
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('fill', LABEL_COLOR);
    title.setAttribute('font', FONT);
    title.textContent = 'Mass (M⊕)';
    this.yAxisSvg.appendChild(title);
  }

  private setupScrollListener(): void {
    let rafId: number | null = null;

    this.container.addEventListener('scroll', () => {
      if (rafId !== null) return;

      rafId = requestAnimationFrame(() => {
        if (this.onScrollCallback) {
          this.onScrollCallback(this.container.scrollLeft);
        }
        if (this.massScale) {
          this.updateYAxisTicks();
        }
        rafId = null;
      });
    });
  }
}

customElements.define('exo-scroll-container', ExoScrollContainer);
