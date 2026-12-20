// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, unmount } from '@/experiments/mount.testing'
import { translate } from '@/i18n/messages'
import { localizeSternGerlachText } from './copy'
import { PREDICTIONS, REQUIRED } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

describe('Stern–Gerlach page', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the erasure prediction only after enough atoms reach the screen, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/spin/stern-gerlach?setup=three&angle=90&seed=2024&level=beginner')
    const erase = localizePredictions('stern-gerlach', PREDICTIONS, locale).find((p) => p.id === 'erase')!
    const target = card(root, PREDICTIONS.findIndex((p) => p.id === 'erase'))
    expect(target.textContent).toContain(erase.question)
    await lockIn(target, 'up')
    const send = (n: string) => button(root, localizeSternGerlachText(n, locale))
    await click(send('Send 10 atoms'))
    expect(target.dataset.stage).toBe('observe')
    expect(target.querySelector('progress')!.getAttribute('max')).toBe(String(REQUIRED.erase))
    expect(target.textContent).not.toContain(erase.explanation)
    await click(send('Send 100 atoms'), 3)
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(erase.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
  })

  it.each<Locale>(['en', 'id', 'ja'])('rings the newest atom in amber and says which spot it is in, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/spin/stern-gerlach?setup=one&seed=2024')
    expect(root.querySelector('.newest-detection')).toBeNull()
    await click(button(root, localizeSternGerlachText('Send 10 atoms', locale)))
    const newest = root.querySelectorAll('.newest-detection')
    expect(newest).toHaveLength(1)
    const hits = root.querySelectorAll('.hit')
    const last = hits[hits.length - 1]!
    expect(newest[0]!.getAttribute('cx')).toBe(last.getAttribute('cx'))
    expect(newest[0]!.getAttribute('cy')).toBe(last.getAttribute('cy'))
    expect(root.querySelector('.lab-legend i.newest')!.parentElement!.textContent).toBe(localizeSternGerlachText('Newest atom', locale))
    const spot = last.classList.contains('up') ? 'upper' : 'lower'
    const template = localizeSternGerlachText(`Screen after {atoms} atoms: {up} in the upper spot and {down} in the lower spot, none in between. The newest atom, ringed in amber, is in the ${spot} spot`, locale)
    const label = root.querySelector('svg.screen')!.getAttribute('aria-label')!
    expect(label.endsWith(template.slice(template.lastIndexOf('}') + 1))).toBe(true)
  })

  it('switches the apparatus with the magnet buttons and replays the same atoms from the same seed', async () => {
    const hits = (root: HTMLElement) => Array.from(root.querySelectorAll('.hit')).map((d) => `${d.getAttribute('cx')},${d.getAttribute('cy')}`).join(' ')
    const first = await mount('/spin/stern-gerlach?seed=77&setup=two&angle=60')
    await click(button(first, 'One magnet'))
    expect(first.querySelectorAll('.magnet')).toHaveLength(1)
    expect(button(first, 'One magnet').getAttribute('aria-pressed')).toBe('true')
    await click(button(first, 'Send 100 atoms'))
    const recorded = hits(first)
    expect(first.querySelectorAll('.hit')).toHaveLength(100)
    unmount()
    const again = await mount('/spin/stern-gerlach?seed=77&setup=one')
    await click(button(again, 'Send 100 atoms'))
    expect(hits(again)).toBe(recorded)
  })

  it('points once to the Glass Qubit lesson where the spin continues as a qubit, in the learner’s language', async () => {
    setLocale('id')
    const root = await mount('/spin/stern-gerlach')
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href^="https://bowo-prasetyo.github.io/quantum-lab/"]'))
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['https://bowo-prasetyo.github.io/quantum-lab/?lang=id#/lessons/bloch-sphere'])
    expect(links[0]!.textContent).toBe('Glass Qubit · Membaca bola Bloch')
    expect(links[0]!.closest('section')!.getAttribute('aria-labelledby')).toBe('meaning-title')
  })

  const readout = (root: HTMLElement, label: string) =>
    Array.from(root.querySelectorAll('.readouts > div')).find((d) => d.querySelector('span')!.textContent === label)!.querySelector('strong')!.textContent

  it.each<Locale>(['en', 'id', 'ja'])('keeps the model probability hidden until the evidence decides the prediction about this apparatus, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/spin/stern-gerlach?setup=two&angle=60&seed=5&level=intermediate')
    const model = localizeSternGerlachText('Model probability of up on the screen', locale)
    const note = translate(locale, 'experiment.modelWaits')
    expect(readout(root, model)).toBe('—')
    expect(root.textContent).toContain(note)
    await click(button(root, localizeSternGerlachText('Send 10 atoms', locale)))
    expect(readout(root, model)).toBe('—')
    // About half the atoms sent reach the screen: the first magnet's lower beam is blocked.
    await click(button(root, localizeSternGerlachText('Send 100 atoms', locale)), Math.ceil((3 * REQUIRED.angle) / 100))
    expect(readout(root, model)).not.toBe('—')
    expect(root.textContent).not.toContain(note)
  })

  it('shows the model probability at once where no prediction tests the apparatus', async () => {
    const root = await mount('/spin/stern-gerlach?setup=two&angle=45&seed=5&level=intermediate')
    expect(readout(root, 'Model probability of up on the screen')).toBe('0.854')
    expect(root.textContent).not.toContain(translate('en', 'experiment.modelWaits'))
  })
})
