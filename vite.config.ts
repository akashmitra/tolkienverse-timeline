import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Avoid Windows FSWatcher EBUSY crashes when dropping newly downloaded images into src/assets/images/
      usePolling: true,
      interval: 500,
      awaitWriteFinish: {
        stabilityThreshold: 400,
        pollInterval: 150,
      },
    },
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
