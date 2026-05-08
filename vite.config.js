import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/iss': {
        target: 'https://api.wheretheiss.at/v1/satellites/25544',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/iss/, ''),
      },
      '/api/astros': {
        target: 'http://api.open-notify.org/astros.json',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/astros/, ''),
      },
      '/api/ai': {
        target: 'https://router.huggingface.co',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ai/, ''),
        xfwd: true,
      },
    }
  }
})
