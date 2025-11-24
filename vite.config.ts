/// <reference types="vitest" />

import legacy from '@vitejs/plugin-legacy'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Charger les variables d'environnement
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      legacy()
    ],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.ts',
      env: {
        // Charger spécifiquement .env.test pour les tests
        ...loadEnv('test', process.cwd(), ''),
      },
      envDir: './',
      // Charger .env.test avant les tests
      environmentOptions: {
        jsdom: {
          url: 'http://localhost:3000'
        }
      }
    },
    build: {
      // Optimisations pour Vercel
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            ionic: ['@ionic/react', '@ionic/react-router']
          }
        }
      },
      // Augmenter la limite de taille des chunks pour Vercel
      chunkSizeWarningLimit: 1000,
      // Optimiser la compression
      minify: 'esbuild',
      sourcemap: mode === 'development'
    },
    define: {
      // Injecter les variables d'environnement
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString())
    },
    server: {
      // Configuration pour le développement
      port: parseInt(env.VITE_PORT) || 8100,
      host: true,
      hmr: {
        port: parseInt(env.VITE_HMR_PORT) || 8101
      }
    },
    preview: {
      port: parseInt(env.VITE_PREVIEW_PORT) || 8080,
      host: true
    }
  }
})
