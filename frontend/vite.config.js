import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Calls to /api go to the Express server, so the front end needs no hard-coded URL.
    proxy: { '/api': 'http://localhost:5000' },
  },
});
