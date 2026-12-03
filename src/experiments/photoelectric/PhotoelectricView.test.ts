// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, settle, slide, unmount } from '@/experiments/mount.testing'
import { PREDICTIONS } from './predictions'
import { localizePhotoelectricText } from './copy'
import { MILLIKAN_POINTS } from './published'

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

  it.each<Locale>(['en', 'id', 'ja'])('keeps Millikan’s measurements hidden until asked for, then decides the Millikan prediction, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/classical/photoelectric?level=intermediate')
    const millikan = localizePredictions('photoelectric', PREDICTIONS, locale).find((p) => p.id === 'millikan')!
    const target = card(root, 3)
    expect(target.textContent).toContain(millikan.question)
    expect(root.querySelector('.data-table')).toBeNull()
    await lockIn(target, 'line')
    expect(target.dataset.stage).toBe('observe')
    await click(button(root, localizePhotoelectricText('Show Millikan’s measurements', locale)))
    await settle()
    expect(root.querySelectorAll('.data-table tbody tr')).toHaveLength(MILLIKAN_POINTS.length)
    expect(target.dataset.stage).toBe('explain')
    expect(target.querySelector('.verdict.right')).not.toBeNull()
    expect(root.querySelector('.result-kind[data-kind="published"]')).not.toBeNull()
  })

  it('opens a shared link with the measurements shown, and the Table II slopes at Advanced', async () => {
    const root = await mount('/classical/photoelectric?level=advanced&data=millikan')
    expect(root.querySelectorAll('.data-table tbody tr')).toHaveLength(MILLIKAN_POINTS.length)
    expect(root.querySelectorAll('svg.strip circle')).toHaveLength(9)
  })
})
