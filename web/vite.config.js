import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The dev server is reached through the preview proxy, whose Host header is
// "<port>-<sandbox id>.<sandbox host domain>". That id rotates, so only the
// domain wildcard is allow-listed (plus whatever the platform injects).
const sandboxHostDomain = process.env.BASE44_SANDBOX_HOST_DOMAIN
const extraHosts = (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS || '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean)

const allowedHosts = [
  ...(sandboxHostDomain ? [`.${sandboxHostDomain}`] : []),
  ...extraHosts,
]

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts,
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET || 'http://localhost:4000',
        changeOrigin: false,
      },
    },
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
})
