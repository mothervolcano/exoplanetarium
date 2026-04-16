import { loadExoplanetData, sortByDistance } from './data/loader';
import { createDistanceScale, createRadiusScale, createMassScale, calculateSVGWidth, calculateSVGHeight } from './rendering/scale';
import { SVGPlanetRenderer } from './rendering/svg-planet-renderer';
import { AxesRenderer } from './rendering/axes-renderer';
import { ExoPopover } from './ui/popover';
import { ExoScrollContainer } from './ui/scroll-container';
import type { Exoplanet, PlanetRenderData } from './data/types';

/**
 * Main application shell as a web component.
 * Orchestrates data loading, rendering, and interaction between child components.
 */
class ExoPlanetarium extends HTMLElement {
  private root: ShadowRoot;
  private renderer!: SVGPlanetRenderer;
  private infoPopover: ExoPopover;
  private scrollContainer: ExoScrollContainer;
  private loadingEl: HTMLDivElement;
  private currentHoveredPlanet: string | null = null;
  private planetDataMap!: Map<string, Exoplanet>;

  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        display: flex;
        flex-direction: column;
        width: 100vw;
        height: 100vh;
        background-color: #000000;
        color: #ffffff;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        overflow: hidden;
      }
      header {
        flex-shrink: 0;
        padding: 12px 20px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        background-color: rgba(10, 14, 39, 0.95);
        z-index: 2;
      }
      header h1 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: #e2e8f0;
      }
      exo-scroll-container {
        flex: 1;
        min-height: 0;
      }
      #loading {
        position: fixed;
        top: 20px;
        left: 20px;
        color: white;
        background: rgba(0, 0, 0, 0.8);
        padding: 10px;
        border-radius: 5px;
      }
    `;

    const header = document.createElement('header');
    header.innerHTML = '<h1>Exoplanets</h1>';

    // Create child components programmatically to guarantee they're upgraded
    this.scrollContainer = new ExoScrollContainer();
    this.infoPopover = new ExoPopover();

    this.loadingEl = document.createElement('div');
    this.loadingEl.id = 'loading';
    this.loadingEl.textContent = 'Loading exoplanets...';

    this.root.append(style, header, this.scrollContainer, this.infoPopover, this.loadingEl);
  }

  connectedCallback() {
    this.init();
  }

  private async init() {
    try {
      console.log('Loading exoplanet data...');
      const data = await loadExoplanetData('/exoplanets.json');
      const exoplanets = sortByDistance(data);

      console.log(`Loaded ${exoplanets.length} exoplanets`);

      if (exoplanets.length === 0) {
        console.error('No valid exoplanet data found!');
        this.root.innerHTML = '<div style="color: white; padding: 20px;">No valid exoplanet data found. Check console for errors.</div>';
        return;
      }

      this.planetDataMap = new Map(exoplanets.map(p => [p.name, p]));

      // Create scales
      const maxDistance = Math.max(...exoplanets.map(p => p.distanceFromEarth));
      const distanceScale = createDistanceScale(maxDistance);
      const radiusScale = createRadiusScale(exoplanets);
      const massScale = createMassScale(exoplanets);

      // Set SVG dimensions based on data
      const svgWidth = calculateSVGWidth(maxDistance);
      const svgHeight = calculateSVGHeight();
      this.scrollContainer.setSVGSize(svgWidth, svgHeight);

      console.log(`SVG width: ${svgWidth}px (${maxDistance.toFixed(2)} light years)`);

      // Initialize renderers
      const svg = this.scrollContainer.getSVG();

      // Draw axes and grid first (behind planets)
      const axesRenderer = new AxesRenderer(svg);
      axesRenderer.render(distanceScale, massScale, svgWidth, svgHeight);
      this.scrollContainer.renderYAxis(massScale);

      this.renderer = new SVGPlanetRenderer(svg);

      // Convert exoplanets to render data
      const planetRenderData: PlanetRenderData[] = exoplanets.map(planet => ({
        planet,
        x: distanceScale(planet.distanceFromEarth),
        y: massScale(planet.mass!),
        displayRadius: radiusScale(planet.radius),
        isVisible: true,
      }));

      // Render all planets
      this.renderer.renderAllPlanets(planetRenderData);

      // Set up interaction
      this.setupEventHandlers(svg);

      console.log('Exoplanetarium initialized successfully');
      console.log(`Rendered ${exoplanets.length} planets`);

      // Scroll so that 0.50 M⊕ is at the top of the viewport
      this.scrollContainer.scrollTo(0, massScale(0.5));
      this.loadingEl.remove();
    } catch (error) {
      console.error('Failed to initialize Exoplanetarium:', error);
    }
  }

  private setupEventHandlers(svg: SVGSVGElement): void {
    svg.addEventListener('mousemove', (e) => {
      const planetName = this.renderer.getPlanetAtPosition(e.clientX, e.clientY);

      if (planetName) {
        if (this.currentHoveredPlanet !== planetName) {
          if (this.currentHoveredPlanet) {
            this.renderer.updatePlanetHover(this.currentHoveredPlanet, false);
          }
          this.currentHoveredPlanet = planetName;
          this.renderer.updatePlanetHover(planetName, true);
        }
        const planet = this.planetDataMap.get(planetName);
        if (planet) {
          this.infoPopover.show(planet, e.clientX, e.clientY);
        }
      } else if (this.currentHoveredPlanet !== null) {
        this.renderer.updatePlanetHover(this.currentHoveredPlanet, false);
        this.currentHoveredPlanet = null;
        this.infoPopover.hide();
      }
    });

    svg.addEventListener('mouseleave', () => {
      if (this.currentHoveredPlanet !== null) {
        this.renderer.updatePlanetHover(this.currentHoveredPlanet, false);
        this.currentHoveredPlanet = null;
        this.infoPopover.hide();
      }
    });

    window.addEventListener('resize', () => {
      this.scrollContainer.handleResize();
    });
  }
}

customElements.define('exo-planetarium', ExoPlanetarium);
