#!/usr/bin/env node
/**
 * Browser smoke test: every page in a real browser, at phone and desktop
 * widths, in both themes. It checks the page structure, horizontal overflow,
 * accessible names and keyboard focus, runs axe (WCAG 2.1 A and AA) with every
 * disclosure open, and plays the template, the double-slit and the
 * photoelectric experiments through to an unlocked explanation. It expects a production preview with the template built in:
 *
 *   VITE_TEMPLATE=1 npm run build && npm run preview -- --port 4173 &
 *   npm run test:browser
 */
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

// Resolved with require so a globally installed Playwright works as well as one installed in CI.
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const axe = require('axe-core')

// Where the preview serves the build (vite.config.ts: base).
const baseUrl = process.env.SMOKE_URL ?? 'http://127.0.0.1:4173/quantum-mechanics/'
/** A page's default address (src/addresses.ts): /classical/photoelectric?level=advanced → …/classical/photoelectric/?level=advanced. */
const at = (route) => {
  const [path, query] = route.split('?')
  const page = path.replace(/^\/+|\/+$/g, '')
  return `${baseUrl}${page ? `${page}/` : ''}${query ? `?${query}` : ''}`
}
const routes = [
  { path: '/', experiment: false },
  { path: '/template', experiment: true },
  { path: '/classical/photoelectric', experiment: true },
  { path: '/classical/blackbody', experiment: true },
  { path: '/duality/double-slit', experiment: true },
  { path: '/wave-function/wave-packet', experiment: true },
  { path: '/systems/particle-in-a-box', experiment: true },
  { path: '/systems/tunnelling', experiment: true },
  { path: '/systems/harmonic-oscillator', experiment: true },
  { path: '/measurement/uncertainty', experiment: true },
  { path: '/spin/stern-gerlach', experiment: true },
  { path: '/entanglement/bell-test', experiment: true },
]
const viewports = [{ width: 390, height: 844, label: 'mobile' }, { width: 1365, height: 900, label: 'desktop' }]
const themes = ['light', 'dark']

const browser = await chromium.launch({ headless: true })
try {
  for (const theme of themes) for (const viewport of viewports) for (const route of routes) {
    const label = `${route.path} ${viewport.label} ${theme}`
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce', colorScheme: theme })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto(at(route.path), { waitUntil: 'domcontentloaded' })
    await page.locator('main h1').first().waitFor({ state: 'visible', timeout: 15000 })
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})

    assert.equal(await page.locator('html').getAttribute('data-theme'), theme, `${label}: theme follows the system`)
    assert.equal(await page.locator('main h1').count(), 1, `${label}: one primary heading`)
    if (route.experiment) assert.ok(await page.locator('main h2').count() >= 4, `${label}: the four learning sections`)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert.ok(overflow <= 2, `${label}: horizontal overflow ${overflow}px`)

    await page.keyboard.press('Tab')
    assert.ok(await page.evaluate(() => Boolean(document.activeElement && document.activeElement !== document.body && document.activeElement.getClientRects().length)), `${label}: keyboard focus reaches a visible control`)

    if (route.path === '/template') {
      // Play the acceptance scenario: predict, collect too few events, then enough.
      await page.goto(at('/template?p=0.7&seed=42&level=beginner'))
      await page.locator('article.prediction').nth(1).waitFor()
      const card = page.locator('article.prediction').nth(1)
      await card.locator('input[value="near"]').check()
      await card.locator('button[type="submit"]').click()
      assert.equal(await card.getAttribute('data-stage'), 'observe', `${label}: prediction locked in`)
      await page.locator('.run-buttons button').nth(1).click()
      assert.equal(await card.getAttribute('data-stage'), 'observe', `${label}: 10 events do not decide`)
      assert.ok(await card.locator('progress').isVisible(), `${label}: evidence progress shown`)
      await page.locator('.run-buttons button').nth(2).click()
      await page.waitForFunction(() => document.querySelectorAll('article.prediction')[1]?.getAttribute('data-stage') === 'explain', null, { timeout: 3000 })
      assert.ok(await card.locator('.verdict.right').isVisible(), `${label}: explanation unlocked`)
    }

    if (route.path === '/duality/double-slit') {
      // Predict, send too few electrons, then enough: the explanation unlocks.
      await page.goto(at('/duality/double-slit?energy=200&separation=270&slits=both&seed=42&level=beginner'))
      const card = page.locator('article.prediction').first()
      await card.waitFor()
      await card.locator('input[value="stripes"]').check()
      await card.locator('button[type="submit"]').click()
      await page.getByRole('button', { name: 'Send 10 electrons' }).click()
      assert.equal(await card.getAttribute('data-stage'), 'observe', `${label}: 10 electrons do not decide`)
      await page.getByRole('button', { name: 'Send 1000 electrons' }).click()
      await page.waitForFunction(() => document.querySelector('article.prediction')?.getAttribute('data-stage') === 'explain', null, { timeout: 3000 })
      assert.equal(await page.locator('.screen-dot').count(), 1010, `${label}: every electron drawn`)
    }

    if (route.path === '/classical/photoelectric') {
      // Predict, then show Millikan's measurements: the explanation unlocks and the data are drawn.
      await page.goto(at('/classical/photoelectric?level=advanced'))
      const card = page.locator('article.prediction').nth(3)
      await card.waitFor()
      await card.locator('input[value="line"]').check()
      await card.locator('button[type="submit"]').click()
      await page.getByRole('button', { name: 'Show Millikan’s measurements' }).click()
      await page.waitForFunction(() => document.querySelectorAll('article.prediction')[3]?.getAttribute('data-stage') === 'explain', null, { timeout: 3000 })
      assert.equal(await page.locator('.data-table tbody tr').count(), 6, `${label}: Millikan's six points listed`)
    }

    // Open every disclosure so axe checks the mathematics and meaning too.
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true }))
    await page.addScriptTag({ content: axe.source })
    const audit = await page.evaluate(async () => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }))
    const violations = audit.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }))
    assert.deepEqual(violations, [], `${label}: WCAG 2.1 AA violations`)

    assert.deepEqual(errors, [], `${label}: no errors in the console`)
    await page.close()
    process.stdout.write(`PASS ${label}\n`)
  }

  // Addresses (docs/engineering/ADDRESSES.md): a page built in a language opens in it,
  // a default address follows the saved choice, and old links land on their new address.
  const addresses = [
    { url: `${baseUrl}ja/spin/stern-gerlach/`, stored: 'id', lang: 'ja', path: '/quantum-mechanics/ja/spin/stern-gerlach/' },
    { url: `${baseUrl}spin/stern-gerlach/`, stored: 'id', lang: 'id', path: '/quantum-mechanics/spin/stern-gerlach/' },
    { url: `${baseUrl}?lang=ja#/systems/tunnelling?level=advanced`, lang: 'ja', path: '/quantum-mechanics/ja/systems/tunnelling/?level=advanced' },
    { url: `${baseUrl}#/duality/double-slit`, lang: 'en', path: '/quantum-mechanics/duality/double-slit/' },
  ]
  for (const address of addresses) {
    const context = await browser.newContext({ locale: 'en-US' })
    if (address.stored) await context.addInitScript((stored) => localStorage.setItem('qm-locale', stored), address.stored)
    const page = await context.newPage()
    await page.goto(address.url)
    await page.locator('main h1').first().waitFor({ state: 'visible', timeout: 15000 })
    await page.waitForFunction((path) => location.pathname + location.search === path, address.path, { timeout: 5000 })
    assert.equal(await page.locator('html').getAttribute('lang'), address.lang, `${address.url}: page language`)
    await context.close()
    process.stdout.write(`PASS ${address.url}\n`)
  }
} finally {
  await browser.close()
}
