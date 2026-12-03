import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { MEASUREMENT_UNCERTAINTY_STRINGS, localizeMeasurementUncertaintyText } from './copy'
import { MEANING } from './meaning'

describe('measurement and uncertainty translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'MeasurementUncertaintyView.vue'), join(__dirname, 'predictions.ts'), MEANING), MEASUREMENT_UNCERTAINTY_STRINGS, localizeMeasurementUncertaintyText)
  })
})
