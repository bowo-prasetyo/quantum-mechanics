import { join } from 'node:path'
import { describe, it } from 'vitest'
import { expectCompleteCopy, pageStrings } from '@/experiments/copy-check.testing'
import { WAVE_PACKET_STRINGS, localizeWavePacketText } from './copy'
import { MEANING } from './meaning'

describe('wave-packet translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with the same placeholders and no stale entries', () => {
    expectCompleteCopy(pageStrings(join(__dirname, 'WavePacketView.vue'), join(__dirname, 'predictions.ts'), MEANING), WAVE_PACKET_STRINGS, localizeWavePacketText)
  })
})
