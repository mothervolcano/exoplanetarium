import type { PlanetRenderData } from '../data/types';
import { PlanetImageGenerator } from './planet-image-generator';

export class SVGPlanetRenderer {
  private svg: SVGSVGElement;
  private imageGenerator: PlanetImageGenerator;
  private planetElements: Map<string, SVGImageElement> = new Map();
  private planetImageCache: Map<number, string> = new Map();

  constructor(svg: SVGSVGElement) {
    this.svg = svg;
    this.imageGenerator = new PlanetImageGenerator();
    this.addGlowFilterDef();
  }

  renderAllPlanets(planets: PlanetRenderData[]): void {
    console.log(`Rendering ${planets.length} planets to SVG...`);

    planets.forEach((data, index) => {
      if (index % 500 === 0) {
        console.log(`Rendered ${index}/${planets.length} planets`);
      }
      this.renderPlanet(data);
    });

    console.log('All planets rendered');
  }

  private addGlowFilterDef(): void {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', 'planet-glow');
    filter.setAttribute('x', '-30%');
    filter.setAttribute('y', '-30%');
    filter.setAttribute('width', '160%');
    filter.setAttribute('height', '160%');
    const glow = document.createElementNS('http://www.w3.org/2000/svg', 'feDropShadow');
    glow.setAttribute('dx', '0');
    glow.setAttribute('dy', '0');
    glow.setAttribute('stdDeviation', '4');
    glow.setAttribute('flood-color', '#a78bfa');
    glow.setAttribute('flood-opacity', '0.9');
    filter.appendChild(glow);
    defs.appendChild(filter);
    this.svg.appendChild(defs);
  }

  private renderPlanet(data: PlanetRenderData): void {
    const { x, y, displayRadius, planet } = data;
    const radius = Math.round(displayRadius);

    let imageDataUrl = this.planetImageCache.get(radius);
    if (!imageDataUrl) {
      imageDataUrl = this.imageGenerator.generatePlanetImage(displayRadius);
      this.planetImageCache.set(radius, imageDataUrl);
    }

    const size = displayRadius * 2;
    const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    image.setAttribute('href', imageDataUrl);
    image.setAttribute('x', String(x - size / 2));
    image.setAttribute('y', String(y - size / 2));
    image.setAttribute('width', String(size));
    image.setAttribute('height', String(size));
    image.setAttribute('data-planet-name', planet.name);
    image.style.cursor = 'pointer';

    this.svg.appendChild(image);
    this.planetElements.set(planet.name, image);
  }

  updatePlanetHover(planetName: string, isHovered: boolean): void {
    const element = this.planetElements.get(planetName);
    if (!element) return;
    element.setAttribute('filter', isHovered ? 'url(#planet-glow)' : '');
  }

  getPlanetAtPosition(x: number, y: number): string | null {
    const root = this.svg.getRootNode() as Document | ShadowRoot;
    const elements = root.elementsFromPoint(x, y);

    for (const element of elements) {
      if (element instanceof SVGImageElement) {
        const planetName = element.getAttribute('data-planet-name');
        if (planetName) return planetName;
      }
    }

    return null;
  }

  clear(): void {
    this.svg.innerHTML = '';
    this.planetElements.clear();
  }
}
