import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { BOX_STRINGS, localizeBoxText } from './copy'
import { MEANING } from './meaning'

describe('particle-in-a-box translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'ParticleInABoxView.vue'), join(__dirname, 'predictions.ts'), MEANING), BOX_STRINGS, localizeBoxText)
  })
})
