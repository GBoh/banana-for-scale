import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  plugins: [svelte()],
  base: './',
  build: {
    rollupOptions: {
      // The higher/lower game is the homepage (D35); the five-round mode is retired to legacy.html;
      // hilo.html redirects old links to the homepage.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        legacy: fileURLToPath(new URL('./legacy.html', import.meta.url)),
        hilo: fileURLToPath(new URL('./hilo.html', import.meta.url)),
      },
    },
  },
})
