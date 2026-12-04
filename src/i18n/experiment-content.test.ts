import { describe, expect, it } from 'vitest'
import type { Prediction } from '@/experiments/prediction'
import { PREDICTIONS as TEMPLATE } from '@/experiments/template/predictions'
import { PREDICTIONS as DOUBLE_SLIT } from '@/experiments/double-slit/predictions'
import { PREDICTIONS as BOX } from '@/experiments/particle-in-a-box/predictions'
import { PREDICTIONS as WAVE_PACKET } from '@/experiments/wave-packet/predictions'
import { PREDICTIONS as PHOTOELECTRIC } from '@/experiments/photoelectric/predictions'
import { PREDICTIONS as TUNNELLING } from '@/experiments/tunnelling/predictions'
import { PREDICTIONS as STERN_GERLACH } from '@/experiments/stern-gerlach/predictions'
import { PREDICTIONS as BELL_TEST } from '@/experiments/bell-test/predictions'
import { PREDICTIONS as MEASUREMENT } from '@/experiments/measurement-uncertainty/predictions'
import { PREDICTIONS as OSCILLATOR } from '@/experiments/harmonic-oscillator/predictions'
import { PREDICTIONS as BLACKBODY } from '@/experiments/blackbody/predictions'
import { localizePredictions, translatedPredictionIds, type PredictionExperimentId } from './experiment-content'

type AnyPredictions = readonly Prediction<never>[]
const EXPERIMENTS: Record<PredictionExperimentId, AnyPredictions> = { template: TEMPLATE, 'double-slit': DOUBLE_SLIT, 'particle-in-a-box': BOX, 'wave-packet': WAVE_PACKET, photoelectric: PHOTOELECTRIC, tunnelling: TUNNELLING, 'stern-gerlach': STERN_GERLACH, 'measurement-uncertainty': MEASUREMENT, 'harmonic-oscillator': OSCILLATOR, blackbody: BLACKBODY, 'bell-test': BELL_TEST }

describe('prediction card translations', () => {
  for (const [experiment, predictions] of Object.entries(EXPERIMENTS) as [PredictionExperimentId, AnyPredictions][]) {
    for (const locale of ['id', 'ja'] as const) {
      it(`${experiment}: translates every prediction and option into ${locale}, with no stale entries`, () => {
        expect([...translatedPredictionIds(experiment, locale)].sort()).toEqual(predictions.map((p) => p.id).sort())
        const localized = localizePredictions(experiment, predictions, locale)
        predictions.forEach((english, i) => {
          const translated = localized[i]!
          for (const field of ['question', 'task', 'explanation'] as const) expect(translated[field], `${english.id} ${field}`).not.toBe(english[field])
          english.options.forEach((option, j) => expect(translated.options[j]!.label, `${english.id} ${option.id}`).not.toBe(option.label))
          // Translation changes only the text: ids, the correct answer and the evidence rule stay.
          expect(translated.correct).toBe(english.correct)
          expect(translated.evidence).toBe(english.evidence)
        })
      })
    }
  }
})
