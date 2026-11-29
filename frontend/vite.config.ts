/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// The API ("/api") and uploaded pictures ("/media/files/<name>") are served by the backend.
// In production Nginx proxies both paths; in development and preview Vite does, so the site
// also works when opened from another device (a phone) with VITE_API_URL=/api/v1.
const mediaProxy = (mode: string) => {
  const api = loadEnv(mode, process.cwd(), '').VITE_API_URL ?? ''
  // A relative API address (production, behind Nginx) means the backend runs locally on 8000.
  const target = /^https?:\/\//.test(api) ? new URL(api).origin : 'http://localhost:8000'
  return {
    // Keep the visitor's Host header: the API redirects "/gallery" to "/gallery/" using it,
    // and a redirect to localhost:8000 breaks on a phone.
    '/api': { target, changeOrigin: false },
    '/media/files': { target, changeOrigin: true },
  }
}

export default defineConfig(({ mode }) => ({
  server: { proxy: mediaProxy(mode) },
  preview: { proxy: mediaProxy(mode) },
  plugins: [
    tailwindcss(),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
}))
