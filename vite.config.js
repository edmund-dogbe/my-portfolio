import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        // Match real package paths only. The object form (`three: ['three', 'three-globe']`)
        // also captured Rollup's shared CommonJS helper, which the entry needs for React, so
        // the 1.8 MB globe chunk was preloaded and evaluated on every route. Virtual modules
        // such as `\0commonjsHelpers.js` never contain `/node_modules/`, so they stay out of
        // the lazy globe vendor chunk. tests/portfolio.spec.js guards this.
        manualChunks(id) {
          if (!id.includes('/node_modules/')) return undefined;
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          if (/\/node_modules\/(three|three-globe)\//.test(id)) return 'three';
          return undefined;
        },
      },
    },
  },
})
