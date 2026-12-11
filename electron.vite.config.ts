import { resolve } from 'node:path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Editions: with src/pro present the build is Backlink Launchpad Pro, without it the open-source Community edition.
// Nothing to switch: src/main/pro.ts and src/renderer/src/pro.ts pick src/pro up when it exists.

export default defineConfig({
  main: {
    build: { externalizeDeps: true },
    resolve: { alias: { '@main': resolve('src/main'), '@core': resolve('src/core'), '@shared': resolve('src/shared') } }
  },
  preload: {
    build: { externalizeDeps: true },
    resolve: { alias: { '@shared': resolve('src/shared') } }
  },
  renderer: {
    resolve: { alias: { '@renderer': resolve('src/renderer/src'), '@shared': resolve('src/shared') } },
    // src/pro (the paid edition) sits outside the renderer root: let the dev server read it.
    server: { fs: { allow: [resolve('src')] } },
    plugins: [react(), tailwindcss()]
  }
})
