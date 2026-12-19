import fs from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Two things are built:
 *   index.html              the older single page application with the development demos (src/)
 *   demo/react/<slug>.html  the React flavour of the demos listed on the homepage of the repository
 *                           (multi page: every demo is a real html file, see demo/react/main.tsx)
 *
 * The React demo pages share their texts and url state with the native JS pages, which are not built
 * by Vite: ../demo/*.ts is imported from outside of this directory (server.fs.allow).
 */
const demoPages = fs
  .readdirSync('demo/react')
  .filter((name) => name.endsWith('.html'))
  .map((name) => `demo/react/${name}`)

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  optimizeDeps: {
    exclude: ['composite-select'],
    entries: ['index.html', ...demoPages],
  },
  resolve: {
    dedupe: ['react', 'react-dom']
  },
  server: {
    watch: {
     // __linked/ holds symlinks to other repositories (ai linkrepo): the watcher follows symlinks, without this it crawls all of them. build/ and cdn/ are products of the build
     ignored: ['**/__linked/**', '**/build/**', '**/cdn/**'],
    },
    fs: {
      allow: ['..'],
    },
  },
  build: {
    rollupOptions: {
      input: ['index.html', ...demoPages],
    },
  },
})
