import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const isNativeApp = process.env.VITE_NATIVE_APP === '1'
const rawBase = process.env.VITE_BASE_PATH || (isNativeApp ? './' : '/')
const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`
const outDir = process.env.VITE_OUT_DIR || 'dist'

export default defineConfig({
  base,
  build: {
    outDir,
    rolldownOptions: {
      output: {
        strictExecutionOrder: true,
        codeSplitting: {
          maxSize: 420_000,
          includeDependenciesRecursively: false,
          groups: [
            { name: 'vendor', test: /[\\/]node_modules[\\/]/ },
            { name: 'courseware', test: /[\\/]src[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [
    // Installed Simscape table data stays out of release and Pages bundles.
    ...((isNativeApp || base !== '/' || process.env.CI) ? [{
      name: 'omit-local-simscape-tables',
      enforce: 'pre' as const,
      load(id:string) {
        if (/\/simscape26\/tables-\d+\.local\?raw$/.test(id)) return "export default '{}'"
      },
    }] : []),
    react(),
    ...(isNativeApp
      ? []
      : [
          VitePWA({
            registerType: 'autoUpdate',
            workbox: {
              clientsClaim: true,
              skipWaiting: true,
              cleanupOutdatedCaches: true,
              maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            },
            includeAssets: ['favicon.svg'],
            manifest: {
              name: 'CFD Assistant',
              short_name: 'CFD Assistant',
              description:
                'Independent CFD calculation and Fluent learning assistant.',
              theme_color: '#0f766e',
              background_color: '#f8faf7',
              display: 'standalone',
              start_url: base,
              scope: base,
              icons: [
                {
                  src: 'favicon.svg',
                  sizes: 'any',
                  type: 'image/svg+xml',
                  purpose: 'any maskable',
                },
              ],
            },
          }),
        ]),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './src/tests/setup.ts',
    maxWorkers: 4,
    testTimeout: 25000,
  },
})
