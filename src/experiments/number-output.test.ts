// @vitest-environment jsdom
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import type { LocationQuery } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { experimentPages } from '@/modules'
import { router } from '@/router'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'

/**
 * Numbers a page writes come in three kinds (CLAUDE.md, "Translation"): text a
 * learner reads follows the language, link parameters are plain data, and TeX
 * keeps English digits. A share link must read back to the same setup in every
 * language: 0.7, never 0,7, which the page cannot read back.
 */
window.matchMedia ??= ((query: string) => ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
window.scrollTo = (() => {}) as typeof window.scrollTo

type Sync = { write: () => Record<string, string>; read: (query: LocationQuery) => void }
let captured: Sync | null = null
vi.mock('@/composables/useQuerySync', async (original) => ({
  ...(await original<typeof import('@/composables/useQuerySync')>()),
  useQuerySync: (options: Sync) => {
    captured = options
  },
}))

/** A link value is a plain word (a level, a scenario) or a plain JavaScript number. */
const PLAIN = /^(?:[a-z][a-z-]*|-?\d+(?:\.\d+)?(?:e[-+]?\d+)?)$/i
const LOCALES: Locale[] = ['en', 'id', 'ja']
const PATHS = experimentPages(true).map((e) => e.path)

async function render(path: string): Promise<string> {
  captured = null
  await router.push(path)
  await router.isReady()
  const component = router.currentRoute.value.matched.at(-1)?.components?.default
  const resolved = typeof component === 'function' ? (await (component as () => Promise<{ default: unknown }>)()).default : component
  const app = createSSRApp({ render: () => h(resolved as never) })
  app.use(router)
  return renderToString(app)
}

afterEach(() => {
  setLocale('en')
  useLevel().value = 'beginner'
})

describe('share links read back to the same setup in every language', () => {
  it.each(PATHS)('%s', async (path) => {
    await render(`${path}?p=0.35&seed=4294967295`)
    const sync = captured as Sync | null
    if (!sync) throw new Error(`${path} does not keep its setup in the URL`)
    for (const locale of LOCALES) {
      setLocale(locale)
      const query = sync.write()
      for (const [key, value] of Object.entries(query)) expect(value, `${path} ${locale} ${key}`).toMatch(PLAIN)
      sync.read(query)
      expect(sync.write(), `${path} ${locale}: write → read → write`).toEqual(query)
    }
  })
})

describe('maths keeps English digits in every language', () => {
  it.each(PATHS)('%s', async (path) => {
    setLocale('id')
    useLevel().value = 'advanced'
    const html = await render(`${path}?p=0.35`)
    const tex = [...html.matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)].map((m) => m[1] ?? '')
    expect(tex.length, path).toBeGreaterThan(0)
    // A decimal comma between digits; TeX's own {,} separator and argument lists do not match.
    expect(tex.filter((t) => /\d,\d/.test(t)), path).toEqual([])
  })
})
