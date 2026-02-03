import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ['recharts', 'react-is'],
    exclude: []
  },
  server: {
    port: 5173,
    host: true,
    fs: {
      strict: false
    }
  },
  build: {
    commonjsOptions: {
      include: [/recharts/, /react-is/, /node_modules/],
      transformMixedEsModules: true
    },
    rollupOptions: {
      external: []
    }
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'react-is']
  }
})