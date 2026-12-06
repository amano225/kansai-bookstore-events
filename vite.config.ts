import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const basePath = process.env.BASE_PATH?.replace(/\/$/, '')

export default defineConfig({
  base: basePath ? `${basePath}/` : '/',
  plugins: [vue()],
})
