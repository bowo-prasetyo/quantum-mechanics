import { describe, expect, it } from 'vitest'
import { MODULES, TEMPLATE_EXPERIMENT } from '@/modules'
import { CATALOGUE_TRANSLATIONS, getLocalizedExperiment, getLocalizedModules } from './home-catalog'

describe('catalogue translations', () => {
  for (const locale of ['id', 'ja'] as const) {
    it(`translates every module and experiment, the template included, into ${locale}`, () => {
      const localized = getLocalizedModules(locale)
      expect(localized.map((m) => m.number)).toEqual(MODULES.map((m) => m.number))
      MODULES.forEach((module, i) => {
        const translated = localized[i]!
        expect(translated.title, `module ${module.number}`).not.toBe(module.title)
        expect(translated.role, `module ${module.number}`).not.toBe(module.role)
        expect(translated.experiments.map((e) => e.id)).toEqual(module.experiments.map((e) => e.id))
        module.experiments.forEach((experiment, j) => {
          expect(translated.experiments[j]!.title, experiment.id).not.toBe(experiment.title)
          expect(translated.experiments[j]!.summary, experiment.id).not.toBe(experiment.summary)
          expect(translated.experiments[j]!.path, experiment.id).toBe(experiment.path)
        })
      })
      expect(getLocalizedExperiment(TEMPLATE_EXPERIMENT, locale).title).not.toBe(TEMPLATE_EXPERIMENT.title)
    })

    it(`has no stale ${locale} entries`, () => {
      const ids = new Set([...MODULES.flatMap((m) => m.experiments.map((e) => e.id)), TEMPLATE_EXPERIMENT.id])
      expect(Object.keys(CATALOGUE_TRANSLATIONS[locale].experiments).filter((id) => !ids.has(id))).toEqual([])
      expect(Object.keys(CATALOGUE_TRANSLATIONS[locale].modules).map(Number).sort()).toEqual(MODULES.map((m) => m.number))
    })
  }

  it('leaves English as the source', () => {
    expect(getLocalizedModules('en')).toBe(MODULES)
  })
})
