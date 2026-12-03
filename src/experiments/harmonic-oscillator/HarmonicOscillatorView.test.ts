// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, settle, slide, unmount } from '@/experiments/mount.testing'
import { localizeOscillatorText } from './copy'
import { PREDICTIONS } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

const index = (id: string) => PREDICTIONS.findIndex((p) => p.id === id)

describe('harmonic-oscillator page', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the stiffer-spring prediction once a state is seen at 1 and 4 eV/nm², in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/systems/harmonic-oscillator?k=1&state=0&level=beginner')
    const stiffer = localizePredictions('harmonic-oscillator', PREDICTIONS, locale).find((p) => p.id === 'stiffer')!
    const target = card(root, index('stiffer'))
    expect(target.textContent).toContain(stiffer.question)
    await lockIn(target, 'four')
    expect(target.dataset.stage).toBe('observe')
    await slide(root, 0, 4)
    await settle()
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(stiffer.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
  })

  it('unlocks the spacing prediction after n = 0 to 3, and the swing after a full period of the coherent state', async () => {
    useLevel().value = 'intermediate'
    const root = await mount('/systems/harmonic-oscillator?k=1&state=0&level=intermediate')
    const spacing = card(root, index('spacing'))
    await lockIn(spacing, 'equal')
    for (const n of ['1', '2']) await click(button(root, `n = ${n}`))
    expect(spacing.dataset.stage).toBe('observe')
    await click(button(root, 'n = 3'))
    expect(spacing.dataset.stage).toBe('explain')
    expect(spacing.querySelector('.verdict.right')).not.toBeNull()

    const swing = card(root, index('swing'))
    await lockIn(swing, 'classical')
    await click(button(root, localizeOscillatorText('Coherent state', 'en')))
    await click(button(root, 'Play time'))
    for (let i = 0; i < 400 && swing.dataset.stage !== 'explain'; i++) await settle(1)
    expect(swing.dataset.stage).toBe('explain')
    await click(button(root, 'Pause time'))
  })

  it('shows turning points at Intermediate and the probability beyond them at Advanced', async () => {
    const beginner = await mount('/systems/harmonic-oscillator?k=1&state=0&level=beginner')
    expect(beginner.textContent).not.toContain('Classical turning points')
    unmount()
    const advanced = await mount('/systems/harmonic-oscillator?k=1&state=0&level=advanced')
    expect(advanced.textContent).toContain('Classical turning points')
    expect(advanced.textContent).toContain('Probability beyond the classical turning points')
    expect(advanced.textContent).toContain('0.157')
  })
})
