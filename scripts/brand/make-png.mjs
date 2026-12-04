// Exports the PNG versions of Quantica's symbol and social preview from the
// SVG files that make-brand.py writes. Uses Playwright, which CI's browser job
// installs; it is not a project dependency.
// Usage, from the repository root: node scripts/brand/make-png.mjs
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const root = resolve('.')
const url = (file) => 'file://' + resolve(root, file)

const browser = await chromium.launch()
const page = await browser.newPage()

async function shot(html, width, height, out) {
  await page.setViewportSize({ width, height })
  await page.setContent(`<html><body style="margin:0">${html}</body></html>`)
  await page.waitForTimeout(150)
  await page.screenshot({ path: resolve(root, out), omitBackground: true, clip: { x: 0, y: 0, width, height } })
}

await page.goto(url('index.html')).catch(() => {}) // a file:// page, so file:// images load
// iOS rounds the corners itself, so the home-screen icon fills its square with Deep Indigo.
await shot(`<div style="width:180px;height:180px;background:#24204F"><img src="${url('public/quantica-mark.svg')}" width="180" height="180" style="display:block"></div>`, 180, 180, 'public/apple-touch-icon.png')
await shot(`<img src="${url('public/quantica-mark.svg')}" width="512" height="512">`, 512, 512, 'docs/brand/quantica-mark-512.png')
await shot(`<img src="${url('docs/brand/social-preview.svg')}" width="1280" height="640">`, 1280, 640, 'docs/brand/social-preview.png')

await browser.close()
console.log('Wrote the PNG files.')
