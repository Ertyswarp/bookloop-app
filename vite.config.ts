import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // TP8 : en développement, les appels /api partent vers le back-end Express.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
