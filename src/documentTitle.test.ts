// @vitest-environment jsdom
import { nextTick } from 'vue'
import { describe, expect, it } from 'vitest'
import { router } from '@/router'
import { setLocale, SUPPORTED_LOCALES } from '@/i18n'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import { experimentPages, TEMPLATE_EXPERIMENT } from '@/modules'
import { documentTitle } from './documentTitle'

window.scrollTo = (() => undefined) as typeof window.scrollTo

describe('document titles', () => {
  it('uses the localized catalogue title for every experiment page, in every language', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const experiment of experimentPages(true)) {
        expect(documentTitle(experiment.path, locale)).toBe(`${getLocalizedExperiment(experiment, locale).title} · Quantica`)
        if (locale !== 'en') expect(documentTitle(experiment.path, locale)).not.toBe(documentTitle(experiment.path, 'en'))
      }
    }
  })

  it('shows the brand on other pages', () => {
    expect(documentTitle('/', 'ja')).toBe('Quantica')
  })

  it('follows navigation and language changes', async () => {
    setLocale('en')
    await router.push(TEMPLATE_EXPERIMENT.path)
    expect(document.title).toBe('Template experiment: one two-outcome measurement · Quantica')
    setLocale('ja')
    await nextTick()
    expect(document.title).toBe(documentTitle(TEMPLATE_EXPERIMENT.path, 'ja'))
    await router.push('/')
    expect(document.title).toBe('Quantica')
    setLocale('en')
  })
})
