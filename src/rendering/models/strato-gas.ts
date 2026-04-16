import type { Environment, Paint } from '@mv/planet-engine';
import {
  baseSphere,
  band,
  chordGrid,
  distribute,
  belt,
  mandorla,
  correctionBlur,
  fitSphere,
  shadow,
  rimLight,
  antiAliasMask,
  merge,
  collector,
  twistWarp,
} from '@mv/planet-engine';
import { chordPartitions } from '@mv/planet-engine/geometry/chord-partitions';
import { sphereWarp } from '@mv/planet-engine/effects/post/sphere-warp';

const COLORS = [
  '#1a4a8a',
  '#2060aa',
  '#1848a0',
  '#0d3366',
  '#244c88',
  '#183070',
  '#2a5aaa',
  '#1040cc',
];

export function stratoGas(env: Environment): Paint {
  const { random } = env;

  // ── Base layer ──
  let result = baseSphere(env, { baseColor: '#09337E', shadowColor: '#021133' });

  // ── Belts ──
  const grid = chordGrid(env, band(-90, 90), { count: 8, jitter: 0.3 });
  const bands = chordPartitions(env, grid);

  const beltAcc = collector(env);
  for (const p of bands.partitions) {
    beltAcc.add(belt(env, p, { color: random.pick(COLORS) }));
  }
  let content = beltAcc.result();

  // ── Storms ──
  const gridStorms = chordGrid(env, band(-50, 50), { count: 6, jitter: 0.2 });
  const plot = distribute(env, gridStorms, { density: 3, margins: [0.1, 0.9], sizeRange: [0.1, 0.3] });
  const storms = plot.extract({ kind: 'probabilistic', probability: 0.3 }, random);

  const stormAcc = collector(env, { blendMode: 'screen' });
  for (const m of storms.marks) {
    let s = mandorla(env, m, { color: 'white' });
    s = correctionBlur(env, s, { amount: 5 });
    stormAcc.add(s);
  }
  content = merge(env, content, stormAcc.result());

  for (const m of storms.marks) {
    twistWarp(env, content, { angle: random.uniform(180, 500), radius: 2, region: m });
  }

  // ── Sphere projection + composite ──
  content = sphereWarp(env, content, { strength: 0.3 });
  // content = fitSphere(env, content);
  result = merge(env, result, content);

  // ── Lighting ──
  result = shadow(env, result, { color: '#021133' });
  result = rimLight(env, result, { color: '#5f83c3' });
  result = antiAliasMask(env, result);

  return result;
}
