import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 3000,
    open: true,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
  },
  resolve: {
    alias: [
      { find: '@mv/planet-engine', replacement: resolve(__dirname, '../planet-engine/src') },
    ],
  },
});
