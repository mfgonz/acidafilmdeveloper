import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

function getLastCommitDate(): string {
  try {
    return execSync('git log -1 --format=%cI').toString().trim()
  } catch {
    return new Date().toISOString()
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/acidafilmdeveloper/',
  define: {
    __LAST_UPDATED__: JSON.stringify(getLastCommitDate()),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon-16.png', 'favicon-32.png', 'favicon-48.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Film Dev Kit · ácida',
        short_name: 'Film Dev Kit',
        description: 'One-click C-41 and B&W film development timer with agitation cues.',
        theme_color: '#2b2b27',
        background_color: '#2b2b27',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'android-chrome-192.png?v=2', sizes: '192x192', type: 'image/png' },
          { src: 'android-chrome-512.png?v=2', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png?v=2', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,otf,ttf,woff,woff2}'],
        // The 512 icons are only for install; no need to precache them for offline use.
        globIgnores: ['**/android-chrome-512.png', '**/maskable-512.png'],
      },
    }),
  ],
})
