// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { formatNumber } from '@/i18n/formatters'
import { button, card, click, lockIn, mount, unmount } from '@/experiments/mount.testing'
import { localizeDoubleSlitText } from './copy'
import { PREDICTIONS, requiredFor } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

describe('double-slit page (P1 acceptance)', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the stripes prediction only after enough detections, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/duality/double-slit?energy=200&separation=270&slits=both&seed=2024&level=beginner')
    const stripes = localizePredictions('double-slit', PREDICTIONS, locale)[0]!
    const target = card(root, 0)
    expect(target.textContent).toContain(stripes.question)
    await lockIn(target, 'smooth')
    const send = (n: string) => button(root, localizeDoubleSlitText(n, locale))
    await click(send('Send 100 electrons'))
    expect(target.dataset.stage).toBe('observe')
    expect(target.querySelector('progress')!.getAttribute('max')).toBe(String(requiredFor(200, 270, 'both')))
    expect(target.textContent).toContain(formatNumber(requiredFor(200, 270, 'both')))
    expect(target.textContent).not.toContain(stripes.explanation)
    await click(send('Send 1000 electrons'))
    expect(target.dataset.stage).toBe('explain')
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
  })

  it('replays the same detections from the same seed', async () => {
    const dots = (root: HTMLElement) => Array.from(root.querySelectorAll('.screen-dot')).map((d) => d.getAttribute('cx')).join(',')
    const first = await mount('/duality/double-slit?seed=77&slits=both')
    await click(button(first, 'Send 100 electrons'))
    const recorded = dots(first)
    expect(recorded.split(',')).toHaveLength(100)
    const other = await mount('/duality/double-slit?seed=78&slits=both')
    await click(button(other, 'Send 100 electrons'))
    expect(dots(other)).not.toBe(recorded)
    const again = await mount('/duality/double-slit?seed=77&slits=both')
    await click(button(again, 'Send 100 electrons'))
    expect(dots(again)).toBe(recorded)
  })

  it('adds the spacing and Davisson–Germer predictions from Intermediate without hiding the beginner ones', async () => {
    expect((await mount('/duality/double-slit?level=beginner')).querySelectorAll('article.prediction')).toHaveLength(2)
    expect((await mount('/duality/double-slit?level=intermediate')).querySelectorAll('article.prediction')).toHaveLength(4)
  })

  it.each<Locale>(['en', 'id', 'ja'])('shows Davisson and Germer’s measurements and unlocks their prediction, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/duality/double-slit?level=intermediate')
    const davisson = localizePredictions('double-slit', PREDICTIONS, locale).find((p) => p.id === 'davisson-germer')!
    const target = card(root, PREDICTIONS.findIndex((p) => p.id === 'davisson-germer'))
    expect(target.textContent).toContain(davisson.question)
    await lockIn(target, 'agree')
    expect(target.dataset.stage).toBe('observe')
    expect(root.querySelector('.data-table')).toBeNull()
    await click(button(root, localizeDoubleSlitText('Show Davisson and Germer’s measurements', locale)))
    expect(target.dataset.stage).toBe('explain')
    expect(target.querySelector('.verdict.right')).not.toBeNull()
    expect(root.querySelectorAll('.data-table tbody tr')).toHaveLength(16)
    expect(root.querySelector('.published svg')!.getAttribute('aria-label')).toBe(localizeDoubleSlitText('Wavelengths from the angles of {count} beams against h/p from their voltages, with the line where the two are equal; {within} lie within 3 % of it', locale).replace('{count}', formatNumber(16)).replace('{within}', formatNumber(15)))
  })

  it('opens with the measurements shown from a shared link', async () => {
    const root = await mount('/duality/double-slit?level=advanced&data=davisson-germer')
    expect(root.querySelectorAll('.data-table tbody tr')).toHaveLength(16)
    expect(root.querySelector('.published .ring')).not.toBeNull()
  })
})
