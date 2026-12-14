import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Ścieżki względne: działa pod /niemiecki/ na GitHub Pages i lokalnie.
  base: './',
  plugins: [react(), tailwindcss()],
})
