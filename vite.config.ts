import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Local-first app: no backend, no analytics, no external calls at build time.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
