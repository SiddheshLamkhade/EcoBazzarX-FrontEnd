import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      // Proxy auth calls specifically so frontend can call '/api/auth/login'
      // and the backend receives '/login' (no /api/auth prefix)
      '/api/auth': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/auth/, ''),
      },
      // Proxy seller endpoints
      '/seller': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      // Proxy admin endpoints
      '/admin': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      // General API proxy: strip the '/api' prefix so '/api/foo' -> '/foo' on backend
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
