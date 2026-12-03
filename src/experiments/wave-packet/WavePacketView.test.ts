// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { button, card, click, lockIn, mount, settle, unmount } from '@/experiments/mount.testing'
import { localizeWavePacketText } from './copy'
import { PREDICTIONS } from './predictions'

afterEach(() => {
  unmount()
  setLocale('en')
  useLevel().value = 'beginner'
})

describe('wave-packet page (P1 acceptance)', () => {
  it.each<Locale>(['en', 'ja'])('unlocks the width prediction when a complete run shows the packet growing, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/wave-function/wave-packet?energy=1&width=0.5&level=beginner')
    const width = localizePredictions('wave-packet', PREDICTIONS, locale)[0]!
    const target = card(root, 0)
    await lockIn(target, 'same')
    await click(button(root, localizeWavePacketText('Release the packet', locale)))
    expect(target.dataset.stage).toBe('observe')
    for (let i = 0; i < 200 && target.dataset.stage !== 'explain'; i++) await settle(1)
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(width.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()
  })
})
