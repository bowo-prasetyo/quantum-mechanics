// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, settle, slide, unmount } from '@/experiments/mount.testing'
import { localizeBlackbodyText } from './copy'
import { PREDICTIONS } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

const index = (id: string) => PREDICTIONS.findIndex((p) => p.id === id)
const checkbox = (root: HTMLElement) => root.querySelector<HTMLInputElement>('input[type="checkbox"]')!

describe('blackbody page', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the peak prediction once 3000 K and 6000 K are seen, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/classical/blackbody?T=3000&classical=0&level=beginner')
    const peak = localizePredictions('blackbody', PREDICTIONS, locale).find((p) => p.id === 'peak')!
    const target = card(root, index('peak'))
    expect(target.textContent).toContain(peak.question)
    await lockIn(target, 'same')
    expect(target.dataset.stage).toBe('observe')
    await slide(root, 0, 6000)
    await settle()
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(peak.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
  })

  it('unlocks the classical and steps predictions when the classical prediction is shown at Intermediate', async () => {
    useLevel().value = 'intermediate'
    const root = await mount('/classical/blackbody?T=3000&classical=0&level=intermediate')
    const classical = card(root, index('classical'))
    const steps = card(root, index('steps'))
    await lockIn(classical, 'diverges')
    await lockIn(steps, 'tiny')
    expect(classical.dataset.stage).toBe('observe')
    expect(root.textContent).not.toContain('Infinite')
    const box = checkbox(root)
    box.checked = true
    box.dispatchEvent(new Event('change'))
    await settle()
    expect(classical.dataset.stage).toBe('explain')
    expect(steps.dataset.stage).toBe('explain')
    expect(classical.querySelector('.verdict.right')).not.toBeNull()
    expect(root.textContent).toContain('Infinite')
  })

  it('switches the vertical axis to a logarithmic scale', async () => {
    const root = await mount('/classical/blackbody?T=3000&level=beginner')
    expect(root.textContent).toContain('relative to the peak at this temperature')
    await click(button(root, localizeBlackbodyText('Logarithmic', 'en')))
    expect(root.textContent).toContain('on a logarithmic scale')
    expect(root.textContent).toContain('10⁶')
  })

  it('adds the energy graph at Intermediate and the visible fraction at Advanced', async () => {
    const beginner = await mount('/classical/blackbody?T=300&level=beginner')
    expect(beginner.textContent).not.toContain('Average energy of one standing wave')
    expect(beginner.textContent).not.toContain('visible light (380–750 nm)')
    unmount()
    const advanced = await mount('/classical/blackbody?T=300&level=advanced')
    expect(advanced.textContent).toContain('Average energy of one standing wave')
    expect(advanced.textContent).toContain('visible light (380–750 nm)')
    expect(advanced.textContent).toContain('7.1 × 10⁻²⁴')
    expect(advanced.textContent).toContain('9,660 nm')
  })
})
