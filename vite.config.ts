import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

// Standalone driver PWA. The `@/` alias mirrors the Hub so the extracted
// `src/features/driver` + `src/routes/_driver` code moves over with imports intact.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 5183,
    proxy: {
      // The driver talks ONLY to the logistics service (never the Hub).
      // Two path families: /api/v10/* (driver parcel/cash/device API) and
      // /api/logistics/* (OTP login). Both proxy to the logistics backend.
      '/api/v10': { target: 'http://localhost:3001', changeOrigin: true },
      '/api/logistics': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
});
