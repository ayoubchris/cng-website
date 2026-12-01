import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps asset paths relative, so the build works on any host or sub-path.
// PREVIEW=1 inlines the fonts into the CSS (for hosts that only allow same-document fonts).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: process.env.PREVIEW ? { outDir: 'dist-preview', assetsInlineLimit: 1_000_000 } : {},
})
