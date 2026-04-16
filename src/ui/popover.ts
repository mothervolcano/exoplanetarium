import type { Exoplanet } from '../data/types';

/**
 * Custom element for displaying planet information as a tooltip popover.
 * Uses Shadow DOM for style encapsulation.
 */
export class ExoPopover extends HTMLElement {
  private root: ShadowRoot;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
    this.root.innerHTML = `
      <style>
        :host {
          position: fixed;
          background-color: rgba(15, 23, 42, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 16px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
          pointer-events: none;
          z-index: 1000;
          max-width: 300px;
          backdrop-filter: blur(10px);
          display: none;
          color: #ffffff;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          font-size: 14px;
        }
        :host([visible]) {
          display: block;
        }
        h3 {
          margin: 0 0 12px;
          color: #60a5fa;
          font-size: 18px;
          font-weight: 600;
        }
        dl {
          display: grid;
          grid-template-columns: auto 1fr;
          gap: 8px;
          margin: 0;
        }
        dt {
          color: #94a3b8;
          font-weight: 500;
        }
        dd {
          color: #e2e8f0;
          text-align: right;
          margin: 0;
        }
      </style>
      <div id="content"></div>
    `;
  }

  /**
   * Shows the popover with planet information at the given position.
   */
  show(planet: Exoplanet, x: number, y: number): void {
    const content = this.root.getElementById('content')!;
    content.innerHTML = this.createContent(planet);
    this.setAttribute('visible', '');

    // Position after making visible so we can measure
    requestAnimationFrame(() => {
      const rect = this.getBoundingClientRect();
      let left = x + 15;
      let top = y + 15;

      if (left + rect.width > window.innerWidth) {
        left = x - rect.width - 15;
      }
      if (top + rect.height > window.innerHeight) {
        top = y - rect.height - 15;
      }

      this.style.left = `${left}px`;
      this.style.top = `${top}px`;
    });
  }

  /**
   * Hides the popover.
   */
  hide(): void {
    this.removeAttribute('visible');
  }

  private createContent(planet: Exoplanet): string {
    const fmt = (value: number | string | undefined, unit = ''): string => {
      if (value === undefined || value === null) return 'Unknown';
      if (typeof value === 'number') return `${value.toFixed(2)} ${unit}`.trim();
      return String(value);
    };

    return `
      <h3>${planet.name}</h3>
      <dl>
        <dt>Distance:</dt>
        <dd>${fmt(planet.distanceFromEarth, 'ly')}</dd>
        <dt>Radius:</dt>
        <dd>${fmt(planet.radius, 'R⊕')}</dd>
        ${planet.mass ? `<dt>Mass:</dt><dd>${fmt(planet.mass, 'M⊕')}</dd>` : ''}
        ${planet.orbitalPeriod ? `<dt>Orbital Period:</dt><dd>${fmt(planet.orbitalPeriod, 'days')}</dd>` : ''}
        ${planet.discoveryMethod ? `<dt>Discovery Method:</dt><dd>${planet.discoveryMethod}</dd>` : ''}
        ${planet.discoveryYear ? `<dt>Discovered:</dt><dd>${planet.discoveryYear}</dd>` : ''}
        ${planet.hostStar ? `<dt>Host Star:</dt><dd>${planet.hostStar}</dd>` : ''}
      </dl>
    `;
  }
}

customElements.define('exo-popover', ExoPopover);
