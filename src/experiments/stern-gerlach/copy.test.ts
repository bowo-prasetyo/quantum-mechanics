import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { STERN_GERLACH_STRINGS, localizeSternGerlachText } from './copy'
import { MEANING } from './meaning'

describe('Stern–Gerlach translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'SternGerlachView.vue'), join(__dirname, 'predictions.ts'), MEANING), STERN_GERLACH_STRINGS, localizeSternGerlachText)
  })
})
