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
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three',
              test: /[\\/]node_modules[\\/](three|@react-three)[\\/]/,
            },
            {
              name: 'motion',
              test: /[\\/]node_modules[\\/](gsap|framer-motion)[\\/]/,
            },
          ],
        },
      },
    },
  },
});
