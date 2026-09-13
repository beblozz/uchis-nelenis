import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Все запросы /api уходят на backend. Так фронтенд и бэкенд
      // работают на одном "источнике" с точки зрения браузера,
      // и cookie сессии передаётся без лишних настроек CORS.
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})
