// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, settle, slide, unmount } from '@/experiments/mount.testing'
import { localizeBoxText } from './copy'
import { PREDICTIONS } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

describe('particle-in-a-box page (P1 acceptance)', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the width prediction once the ground state is seen at 1.0 nm and 0.5 nm, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/systems/particle-in-a-box?width=1&state=1&level=beginner')
    const width = localizePredictions('particle-in-a-box', PREDICTIONS, locale)[0]!
    const target = card(root, 0)
    expect(target.textContent).toContain(width.question)
    await lockIn(target, 'double')
    expect(target.dataset.stage).toBe('observe')
    await slide(root, 0, 0.5)
    await settle()
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(width.explanation)
  })

  it('plays time and unlocks the stationary-state prediction after one full turn of the phase', async () => {
    const root = await mount('/systems/particle-in-a-box?width=1&state=1')
    const target = card(root, 1)
    await lockIn(target, 'still')
    await click(button(root, localizeBoxText('Play time', 'en')))
    // Frames run immediately in the test; one cycle plays in four seconds of frame time.
    for (let i = 0; i < 400 && target.dataset.stage !== 'explain'; i++) await settle(1)
    expect(target.dataset.stage).toBe('explain')
    expect(target.querySelector('.verdict.right')).not.toBeNull()
    await click(button(root, 'Pause time'))
  })
})
