import { describe, expect, it } from 'vitest'
import { PREDICTIONS as TEMPLATE } from '@/experiments/template/predictions'
import { localizePredictions, translatedPredictionIds, type PredictionExperimentId } from './experiment-content'

const EXPERIMENTS: Record<PredictionExperimentId, typeof TEMPLATE> = { template: TEMPLATE }

describe('prediction card translations', () => {
  for (const [experiment, predictions] of Object.entries(EXPERIMENTS) as [PredictionExperimentId, typeof TEMPLATE][]) {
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
