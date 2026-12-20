// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, settle, unmount } from '@/experiments/mount.testing'
import { translate } from '@/i18n/messages'
import { localizeMeasurementUncertaintyText } from './copy'
import { PREDICTIONS, REQUIRED } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

const bars = (root: HTMLElement, quantity: string) => Array.from(root.querySelectorAll(`.plot-${quantity} .bar`)).map((bar) => bar.getAttribute('height')).join(' ')

describe('measurement and uncertainty page', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the expectation-value prediction only after enough position results, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/measurement/uncertainty?packets=two&width=0.5&quantity=position&seed=2024&level=beginner')
    const expectation = localizePredictions('measurement-uncertainty', PREDICTIONS, locale).find((p) => p.id === 'expectation')!
    const target = card(root, PREDICTIONS.findIndex((p) => p.id === 'expectation'))
    expect(target.textContent).toContain(expectation.question)
    await lockIn(target, 'mostly')
    const measure = (n: string) => button(root, localizeMeasurementUncertaintyText(n, locale))
    await click(measure('Measure 10 particles'))
    expect(target.dataset.stage).toBe('observe')
    expect(target.querySelector('progress')!.getAttribute('max')).toBe(String(REQUIRED.expectation))
    expect(target.textContent).not.toContain(expectation.explanation)
    await click(measure('Measure 10 particles'), 2)
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(expectation.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
  })

  it('measures the chosen quantity into its own histogram and replays the same results from the same seed', async () => {
    const first = await mount('/measurement/uncertainty?seed=77&packets=one&width=1')
    await click(button(first, 'Momentum'))
    expect(button(first, 'Momentum').getAttribute('aria-pressed')).toBe('true')
    await click(button(first, 'Measure 100 particles'))
    expect(first.querySelector('.plot-momentum')!.getAttribute('aria-label')).toContain('100 momentum results')
    expect(first.querySelector('.plot-position')!.getAttribute('aria-label')).toContain('0 position results')
    const recorded = bars(first, 'momentum')
    unmount()
    const again = await mount('/measurement/uncertainty?seed=77&packets=one&width=1&quantity=momentum')
    await click(button(again, 'Measure 100 particles'))
    expect(bars(again, 'momentum')).toBe(recorded)
    await click(button(again, 'Two packets'))
    expect(again.querySelector('.plot-momentum')!.getAttribute('aria-label')).toContain('0 momentum results')
  })

  it('adds the product of the spreads at Intermediate and the model spreads at Advanced', async () => {
    const beginner = await mount('/measurement/uncertainty?seed=5&level=beginner')
    expect(beginner.textContent).not.toContain('Product of the spreads')
    unmount()
    const advanced = await mount('/measurement/uncertainty?seed=5&level=advanced&packets=one&width=0.5')
    expect(advanced.textContent).toContain('Product of the spreads')
    expect(advanced.textContent).toContain('Model product σ_x σ_p, in units of ħ/2')
    expect(advanced.textContent).toContain('98.7 nm eV/c')
  })

  it.each<Locale>(['en', 'id', 'ja'])('keeps the model’s distribution hidden until the evidence decides the prediction about this state, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/measurement/uncertainty?packets=one&width=1&quantity=position&seed=2024&level=intermediate')
    const note = translate(locale, 'experiment.modelWaits')
    const label = localizeMeasurementUncertaintyText('Show the model’s distribution', locale)
    Array.from(root.querySelectorAll<HTMLLabelElement>('label.check')).find((l) => l.textContent!.includes(label))!.querySelector('input')!.click()
    await settle()
    const measure = (n: string) => button(root, localizeMeasurementUncertaintyText(n, locale))
    await click(measure('Measure 10 particles'))
    expect(root.querySelector('.plot-position .curve-alt')).toBeNull()
    expect(root.textContent).toContain(note)
    await click(measure('Measure 10 particles'), Math.ceil(REQUIRED.repeat / 10))
    expect(root.querySelector('.plot-position .curve-alt')).not.toBeNull()
    expect(root.textContent).not.toContain(note)
  })

  it('keeps the model spreads hidden at Advanced while a prediction about the state is open, and shows them for a state none tests', async () => {
    const value = (root: HTMLElement) => Array.from(root.querySelectorAll('.readouts > div')).find((d) => d.querySelector('span')!.textContent === 'Model spreads σ_x and σ_p')!.querySelector('strong')!.textContent
    const tested = await mount('/measurement/uncertainty?packets=two&width=0.5&quantity=momentum&seed=2024&level=advanced')
    expect(value(tested)).toBe('—')
    unmount()
    const untested = await mount('/measurement/uncertainty?packets=one&width=1.5&quantity=momentum&seed=2024&level=advanced')
    expect(value(untested)).not.toBe('—')
  })
})
