import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  // GitHub Pages serves the site from /turn-based-game-personalized/.
  base: '/turn-based-game-personalized/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // The Firebase chunks load lazily, on sign-in only.
  build: { chunkSizeWarningLimit: 800, target: 'es2022' },
  test: {
    environment: 'node',
    globals: true,
  },
});
