import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  plugins: [svelte()],
  base: './',
  build: {
    rollupOptions: {
      // Two pages: the five-round mode and the higher/lower variant (D30).
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        hilo: fileURLToPath(new URL('./hilo.html', import.meta.url)),
      },
    },
  },
})
