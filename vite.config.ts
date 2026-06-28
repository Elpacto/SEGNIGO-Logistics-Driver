import { defineConfig } from 'vite';
import { TanStackRouterVite } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

// Standalone driver PWA. The `@/` alias mirrors the Hub so the extracted
// `src/features/driver` + `src/routes/_driver` code moves over with imports intact.
export default defineConfig({
  plugins: [
    // The router plugin MUST run before the react plugin so the generated
    // route tree (routeTree.gen.ts) is in place when React compiles.
    TanStackRouterVite({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Segnigo Driver',
        short_name: 'Segnigo Driver',
        description: 'Segnigo Logistics driver/rider app.',
        display: 'standalone',
        background_color: '#0b0b0b',
        theme_color: '#0b0b0b',
        start_url: '/',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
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
