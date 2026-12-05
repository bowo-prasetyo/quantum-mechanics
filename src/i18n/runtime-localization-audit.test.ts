// @vitest-environment jsdom
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createSSRApp, nextTick } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { describe, expect, it } from 'vitest'
import App from '@/App.vue'
import { router } from '@/router'
import { useLevel } from '@/composables/useLevel'
import { experimentPages } from '@/modules'
import { setLocale, SUPPORTED_LOCALES, type Locale } from './index'
import { isFormulaWord } from '../formula-notation.testing'

/**
 * Renders every page in every language and fails on English left in a
 * translated page: visible text, accessible labels (aria-label, title, alt…),
 * English glue words inside a translated label, unnamed controls and graphics,
 * and a document language that does not follow the selected one. It writes a
 * report to artifacts/ for review.
 *
 * Unlike Physica's audit, which reports candidates for review, this one is
 * strict from the start: a new page cannot add untranslated text.
 */
const ROUTES: readonly { path: string; name: string }[] = [
  { path: '/', name: 'home' },
  ...experimentPages(true).flatMap((page) => [
    { path: page.path, name: page.id },
    { path: `${page.path}?level=advanced`, name: `${page.id}-advanced` },
  ]),
  { path: '/template?level=advanced&p=0.7&seed=1', name: 'template-shared-link' },
  // Shared links that open other states of each page: other settings, the readouts shown only for them, and their notes.
  { path: '/duality/double-slit?level=advanced&energy=800&separation=600&slits=which-path&seed=1', name: 'double-slit-shared-link' },
  { path: '/duality/double-slit?level=advanced&data=davisson-germer', name: 'double-slit-davisson-germer' },
  { path: '/duality/double-slit?level=advanced&data=c60', name: 'double-slit-c60' },
  { path: '/systems/particle-in-a-box?level=advanced&width=0.5&state=mix', name: 'particle-in-a-box-shared-link' },
  { path: '/wave-function/wave-packet?level=advanced&energy=5&width=1.5', name: 'wave-packet-shared-link' },
  { path: '/classical/photoelectric?level=advanced&wavelength=250&brightness=40&phi=4.5', name: 'photoelectric-shared-link' },
  { path: '/classical/photoelectric?level=advanced&wavelength=700&brightness=0&phi=2', name: 'photoelectric-no-emission' },
  { path: '/classical/photoelectric?level=advanced&data=millikan', name: 'photoelectric-millikan' },
  { path: '/classical/blackbody?level=advanced&T=300&classical=1&scale=log', name: 'blackbody-room' },
  { path: '/classical/blackbody?level=advanced&T=6000&classical=1&scale=relative', name: 'blackbody-hot' },
  { path: '/systems/particle-in-a-box?level=advanced&width=1&walls=finite&height=2&state=1', name: 'box-finite' },
  { path: '/systems/particle-in-a-box?level=advanced&width=0.2&walls=finite&height=0.5&state=1', name: 'box-shallow' },
  { path: '/systems/particle-in-a-box?level=advanced&width=1&walls=finite&height=10&state=mix', name: 'box-finite-mix' },
  { path: '/systems/tunnelling?level=advanced&energy=3&height=2&width=0.6', name: 'tunnelling-above' },
  { path: '/systems/tunnelling?level=advanced&energy=0.5&height=4&width=1', name: 'tunnelling-tiny' },
  { path: '/systems/harmonic-oscillator?level=advanced&k=4&state=coherent', name: 'harmonic-oscillator-coherent' },
  { path: '/systems/harmonic-oscillator?level=advanced&k=0.25&state=mix', name: 'harmonic-oscillator-mix' },
  { path: '/measurement/uncertainty?level=advanced&packets=two&width=0.5&quantity=momentum&seed=7', name: 'measurement-uncertainty-two' },
  { path: '/spin/stern-gerlach?level=advanced&setup=three&angle=60&seed=7', name: 'stern-gerlach-three' },
  { path: '/spin/stern-gerlach?level=advanced&setup=one&seed=7', name: 'stern-gerlach-one' },
  { path: '/entanglement/bell-test?level=advanced&source=entangled&seed=7&data=hensen', name: 'bell-test-entangled' },
  { path: '/entanglement/bell-test?level=advanced&source=cards&card=udud&seed=7', name: 'bell-test-cards' },
]

/** Names that stay the same in every language. */
const INTENTIONALLY_SHARED_COPY = new Set(['Quantica', 'Physica', 'Glass Qubit', 'MIT License', 'English', 'Bahasa Indonesia'])

const REVIEWED_ATTRIBUTES = ['aria-label', 'aria-description', 'aria-valuetext', 'alt', 'title', 'placeholder'] as const

type CopyRecord = { route: string; locale: Locale; kind: 'visible-text' | 'accessibility-attribute'; attribute?: string; text: string }

const normalize = (value: string) => value.replace(/\s+/g, ' ').trim()

function isEnglishLike(value: string): boolean {
  if (INTENTIONALLY_SHARED_COPY.has(value)) return false
  const words = value.match(/[A-Za-z]{3,}/g) ?? []
  if (words.length === 0 || value.length < 5) return false
  if (/^https?:\/\//i.test(value)) return false
  if (/^[A-Z\d\s._:+/()–—-]+$/.test(value)) return false
  return true
}

function parse(markup: string): HTMLElement {
  const container = document.createElement('div')
  container.innerHTML = markup
  return container
}

/**
 * Rendered copy, including labels that are not visible as text. Formulas are
 * read too (the text KaTeX draws, not its duplicate MathML): they hold
 * symbols, not words (docs/product/FAMILY.md, principle 6), and
 * `src/formula-notation.test.ts` checks their source.
 */
function collectRenderedCopy(container: HTMLElement, route: string, locale: Locale): CopyRecord[] {
  const records: CopyRecord[] = []
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const parent = walker.currentNode.parentElement
    if (!parent || parent.closest('script, style, pre, code, math')) continue
    const text = normalize(walker.currentNode.textContent ?? '')
    // In a formula, unit symbols and operator names (erg s, V/statV) are notation, not English.
    if (parent.closest('.katex') && (text.match(/[A-Za-z]+/g) ?? []).every(isFormulaWord)) continue
    if (isEnglishLike(text)) records.push({ route, locale, kind: 'visible-text', text })
  }
  for (const element of Array.from(container.querySelectorAll<HTMLElement>('*'))) {
    if (element.closest('script, style, pre, code, math')) continue
    for (const attribute of REVIEWED_ATTRIBUTES) {
      const text = normalize(element.getAttribute(attribute) ?? '')
      if (text && isEnglishLike(text)) records.push({ route, locale, kind: 'accessibility-attribute', attribute, text })
    }
  }
  return records
}

/** The common accessible-name sources of native and ARIA controls. */
function accessibleName(element: Element, container: HTMLElement): string {
  const explicit = normalize(element.getAttribute('aria-label') ?? '')
  if (explicit) return explicit
  const labelledBy = (element.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => normalize(Array.from(container.querySelectorAll<HTMLElement>('[id]')).find((candidate) => candidate.id === id)?.textContent ?? ''))
    .filter(Boolean)
    .join(' ')
  if (labelledBy) return labelledBy
  const title = normalize(element.getAttribute('title') ?? '')
  if (title) return title
  if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement) {
    const labels = Array.from(element.labels ?? []).map((label) => normalize(label.textContent ?? '')).filter(Boolean)
    if (labels.length) return labels.join(' ')
    const byFor = element.id ? container.querySelector(`label[for="${element.id}"]`) : null
    if (byFor) return normalize(byFor.textContent ?? '')
  }
  const wrappingLabel = element.closest('label')
  if (wrappingLabel) return normalize(wrappingLabel.textContent ?? '')
  const clone = element.cloneNode(true) as Element
  clone.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove())
  return normalize(clone.textContent ?? '')
}

function collectUnnamed(container: HTMLElement, route: string, locale: Locale) {
  const selectors = 'button, input:not([type="hidden"]), select, textarea, a[href], summary, progress, [role="button"], [role="img"]'
  return Array.from(container.querySelectorAll(selectors))
    .filter((element) => !accessibleName(element, container))
    .map((element) => ({ route, locale, element: element.tagName.toLowerCase() + (element.getAttribute('role') ? `[role=${element.getAttribute('role')}]` : '') }))
}

/** English function words that must not survive inside a translated accessible label, such as "Posisi against Waktu". */
const ENGLISH_GLUE = /\b(against|versus|and|the|of|with|from|into|is|are|after|at|up|down|events?)\b/i

function collectMixedLabels(container: HTMLElement, route: string, locale: Locale) {
  if (locale === 'en') return []
  const found: { route: string; locale: Locale; attribute: string; text: string }[] = []
  for (const attribute of ['aria-label', 'title', 'alt']) {
    for (const element of Array.from(container.querySelectorAll(`[${attribute}]`))) {
      const text = normalize(element.getAttribute(attribute) ?? '')
      if (ENGLISH_GLUE.test(text) && !INTENTIONALLY_SHARED_COPY.has(text)) found.push({ route, locale, attribute, text })
    }
  }
  return found
}

const key = (record: Pick<CopyRecord, 'kind' | 'attribute' | 'text'>) => [record.kind, record.attribute ?? '', record.text].join('::')

describe('runtime localization audit', () => {
  it('renders every page in every language with no English left in a translated page', async () => {
    window.matchMedia ??= ((media: string) => ({ matches: false, media, onchange: null, addListener: () => undefined, removeListener: () => undefined, addEventListener: () => undefined, removeEventListener: () => undefined, dispatchEvent: () => false })) as typeof window.matchMedia
    window.scrollTo = (() => undefined) as typeof window.scrollTo
    const app = createSSRApp(App)
    app.use(router)
    await router.isReady()

    const snapshots = new Map<string, CopyRecord[]>()
    const unnamed: ReturnType<typeof collectUnnamed> = []
    const mixed: ReturnType<typeof collectMixedLabels> = []
    const languageIssues: { route: string; locale: Locale; actual: string }[] = []
    let renders = 0
    try {
      for (const route of ROUTES) {
        await router.push(route.path)
        await nextTick()
        for (const locale of SUPPORTED_LOCALES) {
          setLocale(locale)
          await nextTick()
          if (document.documentElement.lang !== locale) languageIssues.push({ route: route.name, locale, actual: document.documentElement.lang })
          const container = parse(await renderToString(app))
          snapshots.set(`${route.name}:${locale}`, collectRenderedCopy(container, route.name, locale))
          unnamed.push(...collectUnnamed(container, route.name, locale))
          mixed.push(...collectMixedLabels(container, route.name, locale))
          renders += 1
        }
      }
    } finally {
      setLocale('en')
      useLevel().value = 'beginner'
    }

    const untranslated: CopyRecord[] = []
    for (const route of ROUTES) {
      const english = new Set((snapshots.get(`${route.name}:en`) ?? []).map(key))
      for (const locale of ['id', 'ja'] as const) {
        const seen = new Set<string>()
        for (const record of snapshots.get(`${route.name}:${locale}`) ?? []) {
          if (english.has(key(record)) && !seen.has(key(record))) untranslated.push(record)
          seen.add(key(record))
        }
      }
    }

    const outputDir = resolve(process.cwd(), 'artifacts')
    await mkdir(outputDir, { recursive: true })
    await writeFile(resolve(outputDir, 'localization-runtime-audit.json'), `${JSON.stringify({ routes: ROUTES, renders, untranslated, unnamed, mixed, languageIssues }, null, 2)}\n`, 'utf8')

    // The audit sees the pages it claims to: the template's English controls are in its English render.
    expect((snapshots.get('template:en') ?? []).map((r) => r.text)).toContain('Run 100 events')
    expect(ENGLISH_GLUE.test('Posisi (m) against Waktu (s)')).toBe(true)
    expect(languageIssues, 'The document language must follow the selected locale').toEqual([])
    expect(untranslated, 'English text left in a translated page').toEqual([])
    expect(mixed, 'Translated accessible labels must not contain English words').toEqual([])
    expect(unnamed, 'Every control and named graphic needs an accessible name').toEqual([])
    expect(renders).toBe(ROUTES.length * SUPPORTED_LOCALES.length)
  }, 120_000)
})
