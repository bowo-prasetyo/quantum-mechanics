import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { BELL_TEST_STRINGS, localizeBellTestText } from './copy'
import { MEANING } from './meaning'

describe('Bell test translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'BellTestView.vue'), join(__dirname, 'predictions.ts'), MEANING), BELL_TEST_STRINGS, localizeBellTestText)
  })
})
