// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, unmount } from '@/experiments/mount.testing'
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
})
