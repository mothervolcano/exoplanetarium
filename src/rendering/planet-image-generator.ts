import { createEnvironment } from '@mv/planet-engine';
import { stratoGas } from './models/strato-gas';

export class PlanetImageGenerator {
  generatePlanetImage(displayRadius: number): string {
    const radius = Math.round(displayRadius);
    const env = createEnvironment({ radius, seed: radius });
    const paint = stratoGas(env);
    const dataUrl = env.toDataURL(paint);
    env.dispose();
    return dataUrl;
  }
}
