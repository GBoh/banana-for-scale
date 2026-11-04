import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

const page = (name: string) => fileURLToPath(new URL(`./${name}.html`, import.meta.url))

export default defineConfig({
  plugins: [svelte()],
  base: './',
  build: {
    rollupOptions: {
      // The homepage picks a game: five measurements (classic.html), the daily banana (daily.html,
      // the higher/lower game) or the chain (chain.html). legacy.html and hilo.html redirect old links.
      input: {
        main: page('index'),
        classic: page('classic'),
        daily: page('daily'),
        chain: page('chain'),
        legacy: page('legacy'),
        hilo: page('hilo'),
      },
    },
  },
})
