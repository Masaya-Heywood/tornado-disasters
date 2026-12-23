import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// App source lives in app/. Build output is synced to the repo root for
// GitHub Pages (main branch / root) with relative asset paths.
export default defineConfig({
  root: 'app',
  base: './',
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 600,
  },
  server: {
    host: true,
    port: 5173,
  },
});
