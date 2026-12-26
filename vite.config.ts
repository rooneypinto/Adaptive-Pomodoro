import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves the overview page as index.html and the app as app.html (see pages.yml).
const forPages = process.env.PAGES_BUILD === '1';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        id: './',
        start_url: forPages ? './app.html' : './',
        name: 'Adaptive Pomodoro — Calm Focus Companion',
        short_name: 'Adaptive Pomodoro',
        description:
          'Free, privacy-first Adaptive Pomodoro Companion with energy check-ins, silent flow overtime, reactive rain audio, and active guided breaks.',
        theme_color: '#0b1120',
        background_color: '#0b1120',
        display: 'standalone',
        orientation: 'any',
        categories: ['productivity', 'utilities', 'health'],
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,ogg}', '**/*-latin-*.woff2'],
        // Marketing images are not needed offline.
        globIgnores: ['**/screenshots/**', '**/social-preview*'],
        // Without this the offline cache answers app.html with the overview page.
        ...(forPages && {
          navigateFallback: 'app.html',
          navigateFallbackDenylist: [/\/$/, /\/about\.html/],
          manifestTransforms: [
            async (entries) => ({
              manifest: entries.map((e) => (e.url === 'index.html' ? { ...e, url: 'app.html' } : e)),
              warnings: [],
            }),
          ],
        }),
      },
    }),
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
      },
    },
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
