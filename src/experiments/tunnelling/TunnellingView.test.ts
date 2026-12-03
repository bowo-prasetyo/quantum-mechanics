// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, settle, unmount } from '@/experiments/mount.testing'
import { localizeTunnellingText } from './copy'
import { PREDICTIONS } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

describe('tunnelling page', () => {
  it.each<Locale>(['en', 'id'])('unlocks the below-the-barrier prediction after a complete run, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/systems/tunnelling?energy=1&height=2&width=0.3&level=beginner')
    const below = localizePredictions('tunnelling', PREDICTIONS, locale)[0]!
    const target = card(root, 0)
    await lockIn(target, 'none')
    await click(button(root, localizeTunnellingText('Release the packet', locale)))
    expect(target.dataset.stage).toBe('observe')
    for (let i = 0; i < 400 && target.dataset.stage !== 'explain'; i++) await settle(1)
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(below.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
  }, 30000)
})
