import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { BLACKBODY_STRINGS, localizeBlackbodyText } from './copy'
import { MEANING } from './meaning'

describe('blackbody translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'BlackbodyView.vue'), join(__dirname, 'predictions.ts'), MEANING), BLACKBODY_STRINGS, localizeBlackbodyText)
  })
})
