
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    port: 5173,
    open: false,
  },

  build: {
    chunkSizeWarningLimit: 1000,

    // Vite 8 / Rolldown build configuration
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Three.js core
            {
              name: 'three-core',
              test: /[\\/]node_modules[\\/]three[\\/]/,
            },

            // React Three Fiber and Drei
            {
              name: 'react-three',
              test: /[\\/]node_modules[\\/]@react-three[\\/]/,
            },

            // Animation libraries
            {
              name: 'motion',
              test: /[\\/]node_modules[\\/](?:gsap|framer-motion)[\\/]/,
            },
          ],
        },
      },
    },
  },
});
