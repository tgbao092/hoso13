import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.replace(/\\/g, '/').includes('/node_modules/@babylonjs/')) {
            return 'babylon';
          }
        },
      },
    },
  },
});
