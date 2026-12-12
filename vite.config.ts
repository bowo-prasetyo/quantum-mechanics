import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { prerender } from './scripts/prerender.mjs'

export default defineConfig(({ command, isPreview }) => ({
  // Each page has its own address (docs/engineering/ADDRESSES.md), so the
  // build must know where it is published: under /quantum-mechanics/ on
  // GitHub Pages. To publish elsewhere, build with BASE_PATH, such as
  // BASE_PATH=/ for a domain root or BASE_PATH=/physics/quantica/ for a folder
  // on a school server. The dev server and the tests run at the root; the
  // preview of a build runs where the build was made for.
  base: command === 'build' || isPreview ? (process.env.BASE_PATH ?? '/quantum-mechanics/') : '/',
  // After the build, every page is written in every language.
  plugins: [vue(), prerender()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}))
