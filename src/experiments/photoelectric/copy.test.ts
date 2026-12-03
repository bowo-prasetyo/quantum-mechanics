import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { PHOTOELECTRIC_STRINGS, localizePhotoelectricText } from './copy'
import { MEANING } from './meaning'

describe('photoelectric translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'PhotoelectricView.vue'), join(__dirname, 'predictions.ts'), MEANING), PHOTOELECTRIC_STRINGS, localizePhotoelectricText)
  })
})
