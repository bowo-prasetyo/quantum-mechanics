import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { TUNNELLING_STRINGS, localizeTunnellingText } from './copy'
import { MEANING } from './meaning'

describe('tunnelling translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'TunnellingView.vue'), join(__dirname, 'predictions.ts'), MEANING), TUNNELLING_STRINGS, localizeTunnellingText)
  })
})
