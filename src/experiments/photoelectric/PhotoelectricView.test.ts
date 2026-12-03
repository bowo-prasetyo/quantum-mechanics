// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { card, lockIn, mount, settle, slide, unmount } from '@/experiments/mount.testing'
import { PREDICTIONS } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

describe('photoelectric page (P1 acceptance)', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the colour prediction once dim violet and bright red have both been tried, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/classical/photoelectric?wavelength=650&brightness=100&phi=2.3&level=beginner')
    const colour = localizePredictions('photoelectric', PREDICTIONS, locale)[0]!
    const target = card(root, 0)
    await lockIn(target, 'red')
    expect(root.querySelector('.lab-note')).not.toBeNull()
    await slide(root, 0, 400)
    await slide(root, 1, 10)
    await settle()
    expect(root.querySelector('.lab-note')).toBeNull()
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(colour.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
  })
})
