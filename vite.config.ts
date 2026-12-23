import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    sourcemap: false,
    minify: 'esbuild',
    assetsInlineLimit: 4096
  },
  worker: {
    format: 'es'
  },
  server: {
    port: 5173,
    strictPort: false
  }
});
