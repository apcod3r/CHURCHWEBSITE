/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// Uploaded pictures are stored as "/media/files/<name>" and served by the backend.
// In production Nginx proxies that path to the API; in development and preview Vite does.
const mediaProxy = (mode: string) => {
  const api = loadEnv(mode, process.cwd(), '').VITE_API_URL ?? ''
  // A relative API address (production, behind Nginx) means the backend runs locally on 8000.
  const target = /^https?:\/\//.test(api) ? new URL(api).origin : 'http://localhost:8000'
  return { '/media/files': { target, changeOrigin: true } }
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
