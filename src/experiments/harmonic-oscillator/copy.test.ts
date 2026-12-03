import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { OSCILLATOR_STRINGS, localizeOscillatorText } from './copy'
import { MEANING } from './meaning'

describe('harmonic-oscillator translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'HarmonicOscillatorView.vue'), join(__dirname, 'predictions.ts'), MEANING), OSCILLATOR_STRINGS, localizeOscillatorText)
  })
})
