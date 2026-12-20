// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { fixed, formatNumber } from '@/i18n/formatters'
import { button, card, click, lockIn, mount, settle, unmount } from '@/experiments/mount.testing'
import { translate } from '@/i18n/messages'
import { router } from '@/router'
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

  it.each<Locale>(['en', 'id', 'ja'])('rings the newest detection in amber, on the last dot, and names it in text, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/duality/double-slit?seed=77&slits=both')
    const screen = root.querySelector('svg.screen')!
    expect(root.querySelector('.newest-detection')).toBeNull()
    expect(screen.getAttribute('aria-label')).not.toContain(localizeDoubleSlitText('Newest detection', locale))
    await click(button(root, localizeDoubleSlitText('Send 100 electrons', locale)))
    const newest = root.querySelectorAll('.newest-detection')
    expect(newest).toHaveLength(1)
    const dots = root.querySelectorAll('.screen-dot')
    const last = dots[dots.length - 1]!
    expect(newest[0]!.getAttribute('cx')).toBe(last.getAttribute('cx'))
    expect(newest[0]!.getAttribute('cy')).toBe(last.getAttribute('cy'))
    expect(root.querySelector('.newest-ring')).not.toBeNull()
    expect(root.querySelector('.lab-legend i.newest')!.parentElement!.textContent).toBe(localizeDoubleSlitText('Newest detection', locale))
    const template = localizeDoubleSlitText('{count} detections on the screen with this setup; each dot is one electron, and the newest, ringed in amber, is at {x} mm', locale)
    expect(screen.getAttribute('aria-label')).toContain(template.slice(template.indexOf('{count}') + '{count}'.length, template.indexOf('{x}')))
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

  it('adds the spacing, Davisson–Germer and C₆₀ wavelength predictions from Intermediate without hiding the beginner ones', async () => {
    expect((await mount('/duality/double-slit?level=beginner')).querySelectorAll('article.prediction')).toHaveLength(3)
    expect((await mount('/duality/double-slit?level=intermediate')).querySelectorAll('article.prediction')).toHaveLength(6)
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
    expect(root.querySelector('.published .band')).toBeNull()
  })

  it.each<Locale>(['en', 'id', 'ja'])('shows the C₆₀ measurements and unlocks the beginner C₆₀ prediction, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/duality/double-slit?level=beginner')
    const visible = PREDICTIONS.filter((p) => p.minLevel === 'beginner')
    const c60 = localizePredictions('double-slit', PREDICTIONS, locale).find((p) => p.id === 'c60')!
    const target = card(root, visible.findIndex((p) => p.id === 'c60'))
    expect(target.textContent).toContain(c60.question)
    await lockIn(target, 'one-peak')
    expect(target.dataset.stage).toBe('observe')
    expect(root.querySelector('.published .band')).toBeNull()
    await click(button(root, localizeDoubleSlitText('Show the C₆₀ measurements', locale)))
    expect(target.dataset.stage).toBe('explain')
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
    expect(root.querySelectorAll('.published .band')).toHaveLength(2)
    expect(root.querySelector('.data-table')).toBeNull()
    const label = localizeDoubleSlitText('Where the measured speeds put the first-order peaks: {offset} µm either side of the straight-through beam at the most probable speed, spread from {near} to {far} µm by the range of speeds', locale)
      .replace('{offset}', fixed(31.49, 1)).replace('{near}', fixed(23.68, 1)).replace('{far}', fixed(44.32, 1))
    expect(Array.from(root.querySelectorAll('.published svg')).map((svg) => svg.getAttribute('aria-label'))).toContain(label)
  })

  it('opens with both data sets shown from a shared link, and writes both back into it', async () => {
    const root = await mount('/duality/double-slit?level=intermediate&data=davisson-germer,c60')
    expect(root.querySelectorAll('.data-table tbody tr')).toHaveLength(16)
    expect(root.querySelectorAll('.published .band')).toHaveLength(2)
    for (const id of ['davisson-germer', 'c60', 'c60-wavelength']) expect(card(root, PREDICTIONS.findIndex((p) => p.id === id)).textContent).toBeTruthy()
    expect(String(router.currentRoute.value.query.data)).toBe('davisson-germer,c60')
  })

  it.each<Locale>(['en', 'id', 'ja'])('keeps the model’s pattern hidden until the evidence decides the prediction about this setup, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/duality/double-slit?energy=200&separation=270&slits=both&seed=2024&level=beginner')
    const note = translate(locale, 'experiment.modelWaits')
    const box = Array.from(root.querySelectorAll<HTMLLabelElement>('label.check')).find((l) => l.textContent!.includes(localizeDoubleSlitText('Show the pattern the model expects', locale)))!.querySelector('input')!
    box.click()
    await settle()
    const send = (n: string) => button(root, localizeDoubleSlitText(n, locale))
    await click(send('Send 100 electrons'))
    expect(root.querySelector('.lab-plot .curve-alt')).toBeNull()
    expect(root.textContent).toContain(note)
    await click(send('Send 1000 electrons'))
    expect(root.querySelector('.lab-plot .curve-alt')).not.toBeNull()
    expect(root.textContent).not.toContain(note)
  })

  it('shows the model’s pattern at once with one slit, which no prediction tests', async () => {
    const root = await mount('/duality/double-slit?energy=200&separation=270&slits=left&seed=2024&level=beginner')
    Array.from(root.querySelectorAll<HTMLLabelElement>('label.check')).find((l) => l.textContent!.includes('Show the pattern the model expects'))!.querySelector('input')!.click()
    await settle()
    await click(button(root, 'Send 10 electrons'))
    expect(root.querySelector('.lab-plot .curve-alt')).not.toBeNull()
  })

  it('keeps the wavelength and stripe spacing hidden at Intermediate until the spacing prediction is decided', async () => {
    const root = await mount('/duality/double-slit?energy=200&separation=270&slits=both&seed=2024&level=intermediate')
    const value = (label: string) => Array.from(root.querySelectorAll('.readouts > div')).find((d) => d.querySelector('span')!.textContent === label)!.querySelector('strong')!.textContent
    expect(value('Electron wavelength λ')).toBe('—')
    expect(value('Stripe spacing λL/d')).toBe('—')
    useLevel().value = 'beginner'
    await settle()
    expect(value('Electron wavelength λ')).not.toBe('—')
  })
})
