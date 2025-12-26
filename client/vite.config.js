import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    vue()
  ],
  server: {
    host: true // or '0.0.0.0' if you want to be explicit
  },
  resolve: {
    alias: {
      // This tells Vite that @ means the src folder
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
