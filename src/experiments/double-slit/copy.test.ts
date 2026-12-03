import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { DOUBLE_SLIT_STRINGS, localizeDoubleSlitText } from './copy'
import { MEANING } from './meaning'

describe('double-slit translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'DoubleSlitView.vue'), join(__dirname, 'predictions.ts'), MEANING), DOUBLE_SLIT_STRINGS, localizeDoubleSlitText)
  })
})
