/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { apiDevPlugin } from './scripts/api-dev-plugin.ts';
import { problemIndexPlugin } from './scripts/problem-index-plugin.ts';

export default defineConfig({
  plugins: [react(), problemIndexPlugin(), apiDevPlugin()],
  build: {
    // The only chunk above Vite's default 500 kB is Shiki's C++ grammar, which is
    // lazy-loaded the first time C++ code is shown. The initial-load budget is
    // enforced separately by scripts/check-bundle.ts.
    chunkSizeWarningLimit: 900,
  },
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts', 'server/**/*.test.ts'],
    environment: 'node',
  },
});
