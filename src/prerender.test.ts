// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import { experimentPages, TEMPLATE_EXPERIMENT } from '@/modules'
import { PAGE_PATHS, renderPage, SITEMAP_PATHS } from './prerender'

window.matchMedia ??= ((query: string) => ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
window.scrollTo = (() => undefined) as typeof window.scrollTo

/** What the build writes for each address (src/prerender.ts, scripts/prerender.mjs). */
describe('pages written by the build', () => {
  it('are the home page and every built experiment; search engines never hear of the template', () => {
    expect(SITEMAP_PATHS).toEqual(['/', ...experimentPages(false).map((e) => e.path)].sort((a, b) => PAGE_PATHS.indexOf(a) - PAGE_PATHS.indexOf(b)))
    expect(SITEMAP_PATHS).not.toContain(TEMPLATE_EXPERIMENT.path)
  })

  it('hold the page in the language its address names, with links that keep it', async () => {
    const experiment = experimentPages(false).find((e) => e.id === 'stern-gerlach')!
    const page = await renderPage(experiment.path, 'ja')
    expect(page.file).toBe('ja/spin/stern-gerlach/index.html')
    expect(page.lang).toBe('ja')
    expect(page.head.title).toContain(getLocalizedExperiment(experiment, 'ja').title)
    expect(page.html).toMatch(new RegExp(`<h1[^>]*>${getLocalizedExperiment(experiment, 'ja').title}</h1>`))
    expect(page.html).toContain('href="/ja/entanglement/bell-test/"')
  })

  it('show the default address in English, with links that keep no language', async () => {
    const page = await renderPage('/', null)
    expect(page.file).toBe('index.html')
    expect(page.lang).toBe('en')
    expect(page.html).toContain('href="/spin/stern-gerlach/"')
    expect(page.html).not.toMatch(/href="\/(en|id|ja)\//)
  })
})
