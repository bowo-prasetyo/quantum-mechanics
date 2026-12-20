// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, unmount } from '@/experiments/mount.testing'
import { translate } from '@/i18n/messages'
import { localizeBellTestText } from './copy'
import { PREDICTIONS, REQUIRED_PER_COMBINATION } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

const index = (id: string) => PREDICTIONS.filter((p) => p.minLevel === 'beginner').findIndex((p) => p.id === id)

describe('Bell test page', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the score prediction only after enough pairs in every combination, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/entanglement/bell-test?source=entangled&seed=2024&level=beginner')
    const chsh = localizePredictions('bell-test', PREDICTIONS, locale).find((p) => p.id === 'chsh')!
    const target = card(root, index('chsh'))
    expect(target.textContent).toContain(chsh.question)
    await lockIn(target, 'two')
    const send = (n: string) => button(root, localizeBellTestText(n, locale))
    await click(send('Send 10 pairs'))
    expect(target.dataset.stage).toBe('observe')
    expect(target.textContent).not.toContain(chsh.explanation)
    await click(send('Send 1000 pairs'))
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(chsh.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
    expect(REQUIRED_PER_COMBINATION.chsh).toBeLessThan(1010 / 4 / 2)
  })

  it('replays the same pairs from the same seed, and lets a card be written and shared', async () => {
    const latest = (root: HTMLElement) => root.querySelector('table.recent')!.textContent
    const first = await mount('/entanglement/bell-test?seed=77&source=direction')
    await click(button(first, 'Send 100 pairs'))
    const recorded = latest(first)
    unmount()
    const again = await mount('/entanglement/bell-test?seed=77&source=direction')
    await click(button(again, 'Send 100 pairs'))
    expect(latest(again)).toBe(recorded)
    await click(button(again, 'Answer cards'))
    const downs = Array.from(again.querySelectorAll<HTMLButtonElement>('.answer button')).filter((b) => b.textContent === 'down')
    expect(downs).toHaveLength(4)
    await click(downs[0]!)
    expect(downs[0]!.getAttribute('aria-pressed')).toBe('true')
    await click(button(again, 'Send 100 pairs'))
    // Every card gives |S| = 2 exactly, once every combination has a pair.
    const readout = Array.from(again.querySelectorAll('.readouts div')).find((d) => d.textContent!.startsWith('Size of the measured score'))!
    expect(readout.querySelector('strong')!.textContent).toBe('2.00')
    unmount()
    // A shared link carries the card.
    const shared = await mount('/entanglement/bell-test?seed=77&source=cards&card=dudd')
    const pressed = Array.from(shared.querySelectorAll<HTMLButtonElement>('.answer button[aria-pressed="true"]')).map((b) => b.textContent).join(' ')
    expect(pressed).toBe('down up down down')
  })

  it('decides the published prediction when the measurement is shown, and keeps it in the link', async () => {
    const root = await mount('/entanglement/bell-test?seed=5')
    const target = card(root, index('hensen'))
    await lockIn(target, 'above')
    await click(button(root, 'Show the published measurement'))
    expect(target.dataset.stage).toBe('explain')
    expect(root.textContent).toContain('2.42 ± 0.20')
    unmount()
    // A shared link with data=hensen opens with the measurement shown.
    const shared = await mount('/entanglement/bell-test?seed=5&data=hensen')
    expect(shared.textContent).toContain('2.42 ± 0.20')
  })

  it('points once to the two Glass Qubit lessons where entangled pairs continue, in the learner’s language', async () => {
    setLocale('ja')
    const root = await mount('/entanglement/bell-test')
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('#meaning-title ~ .bridge-links a'))
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'https://bowo-prasetyo.github.io/quantum-lab/?lang=ja#/lessons/bell-pair',
      'https://bowo-prasetyo.github.io/quantum-lab/?lang=ja#/lessons/correlation-vs-entanglement',
    ])
    expect(links.map((a) => a.textContent)).toEqual(['Glass Qubit · ベルペア', 'Glass Qubit · 相関はもつれではない'])
    const external = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href^="https://bowo-prasetyo.github.io/quantum-lab/"]'))
    expect(external).toHaveLength(2)
  })

  const readout = (root: HTMLElement, label: string) =>
    Array.from(root.querySelectorAll('.readouts > div')).find((d) => d.querySelector('span')!.textContent === label)!.querySelector('strong')!.textContent

  it.each<Locale>(['en', 'id', 'ja'])('keeps the model score hidden until the evidence decides the score prediction, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/entanglement/bell-test?source=entangled&seed=2024&level=intermediate')
    const model = localizeBellTestText('Model score S', locale)
    const note = translate(locale, 'experiment.modelWaits')
    expect(readout(root, model)).toBe('—')
    expect(root.textContent).toContain(note)
    await click(button(root, localizeBellTestText('Send 10 pairs', locale)))
    expect(readout(root, model)).toBe('—')
    await click(button(root, localizeBellTestText('Send 1000 pairs', locale)))
    expect(readout(root, model)).not.toBe('—')
    expect(root.textContent).not.toContain(note)
  })
})
