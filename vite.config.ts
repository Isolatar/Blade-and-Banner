import { defineConfig } from 'vite'

export default defineConfig({
  base: '/Blade-and-Banner/',
  build: { target: 'safari16', chunkSizeWarningLimit: 1600 }
})
