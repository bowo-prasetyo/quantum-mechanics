import { MODULES } from '@/modules'
import { BELL_TEST_STRINGS, localizeBellTestText } from '@/experiments/bell-test/copy'
import { PREDICTIONS as bellTestPredictions } from '@/experiments/bell-test/predictions'
import { BLACKBODY_STRINGS, localizeBlackbodyText } from '@/experiments/blackbody/copy'
import { PREDICTIONS as blackbodyPredictions } from '@/experiments/blackbody/predictions'
import { DOUBLE_SLIT_STRINGS, localizeDoubleSlitText } from '@/experiments/double-slit/copy'
import { PREDICTIONS as doubleSlitPredictions } from '@/experiments/double-slit/predictions'
import { OSCILLATOR_STRINGS, localizeOscillatorText } from '@/experiments/harmonic-oscillator/copy'
import { PREDICTIONS as harmonicOscillatorPredictions } from '@/experiments/harmonic-oscillator/predictions'
import { MEASUREMENT_UNCERTAINTY_STRINGS, localizeMeasurementUncertaintyText } from '@/experiments/measurement-uncertainty/copy'
import { PREDICTIONS as measurementUncertaintyPredictions } from '@/experiments/measurement-uncertainty/predictions'
import { BOX_STRINGS, localizeBoxText } from '@/experiments/particle-in-a-box/copy'
import { PREDICTIONS as particleInABoxPredictions } from '@/experiments/particle-in-a-box/predictions'
import { PHOTOELECTRIC_STRINGS, localizePhotoelectricText } from '@/experiments/photoelectric/copy'
import { PREDICTIONS as photoelectricPredictions } from '@/experiments/photoelectric/predictions'
import { STERN_GERLACH_STRINGS, localizeSternGerlachText } from '@/experiments/stern-gerlach/copy'
import { PREDICTIONS as sternGerlachPredictions } from '@/experiments/stern-gerlach/predictions'
import { TUNNELLING_STRINGS, localizeTunnellingText } from '@/experiments/tunnelling/copy'
import { PREDICTIONS as tunnellingPredictions } from '@/experiments/tunnelling/predictions'
import { WAVE_PACKET_STRINGS, localizeWavePacketText } from '@/experiments/wave-packet/copy'
import { PREDICTIONS as wavePacketPredictions } from '@/experiments/wave-packet/predictions'
import { getLocalizedModules } from './home-catalog'
import { localizePredictions, type PredictionExperimentId } from './experiment-content'
import type { Locale } from './locales'
import { messages } from './messages'

/**
 * Every text a learner reads, in English with its Indonesian and Japanese:
 * the interface messages, the catalogue, and each experiment's page text
 * (its copy.ts, which also translates its Meaning statements) and prediction
 * cards. The template is left out: it is for authors and never deployed.
 * The glossary test reads it.
 */
export interface Translation {
  /** Where the text comes from, for messages. */
  readonly source: string
  readonly en: string
  readonly id: string
  readonly ja: string
}

type PredictionText = { readonly id: string; readonly question: string; readonly task: string; readonly options: readonly { readonly id: string; readonly label: string }[]; readonly explanation: string }

const PAGES: readonly { id: PredictionExperimentId; strings: readonly string[]; localize: (value: string, locale: Locale) => string; predictions: readonly PredictionText[] }[] = [
  { id: 'bell-test', strings: BELL_TEST_STRINGS, localize: localizeBellTestText, predictions: bellTestPredictions },
  { id: 'blackbody', strings: BLACKBODY_STRINGS, localize: localizeBlackbodyText, predictions: blackbodyPredictions },
  { id: 'double-slit', strings: DOUBLE_SLIT_STRINGS, localize: localizeDoubleSlitText, predictions: doubleSlitPredictions },
  { id: 'harmonic-oscillator', strings: OSCILLATOR_STRINGS, localize: localizeOscillatorText, predictions: harmonicOscillatorPredictions },
  { id: 'measurement-uncertainty', strings: MEASUREMENT_UNCERTAINTY_STRINGS, localize: localizeMeasurementUncertaintyText, predictions: measurementUncertaintyPredictions },
  { id: 'particle-in-a-box', strings: BOX_STRINGS, localize: localizeBoxText, predictions: particleInABoxPredictions },
  { id: 'photoelectric', strings: PHOTOELECTRIC_STRINGS, localize: localizePhotoelectricText, predictions: photoelectricPredictions },
  { id: 'stern-gerlach', strings: STERN_GERLACH_STRINGS, localize: localizeSternGerlachText, predictions: sternGerlachPredictions },
  { id: 'tunnelling', strings: TUNNELLING_STRINGS, localize: localizeTunnellingText, predictions: tunnellingPredictions },
  { id: 'wave-packet', strings: WAVE_PACKET_STRINGS, localize: localizeWavePacketText, predictions: wavePacketPredictions },
]

/** The experiments whose text the corpus holds; a test checks it against the catalogue. */
export const CORPUS_EXPERIMENTS: readonly string[] = PAGES.map((page) => page.id)

function predictionTexts(prediction: PredictionText): string[] {
  return [prediction.question, prediction.task, ...prediction.options.map((option) => option.label), prediction.explanation]
}

export function translationCorpus(): Translation[] {
  const corpus: Translation[] = []
  for (const key of Object.keys(messages.en) as (keyof typeof messages.en)[]) {
    corpus.push({ source: `messages ${key}`, en: messages.en[key], id: messages.id[key], ja: messages.ja[key] })
  }
  const [id, ja] = [getLocalizedModules('id'), getLocalizedModules('ja')]
  MODULES.forEach((module, m) => {
    corpus.push({ source: `catalogue module ${module.number}`, en: module.title, id: id[m]!.title, ja: ja[m]!.title })
    corpus.push({ source: `catalogue module ${module.number}`, en: module.role, id: id[m]!.role, ja: ja[m]!.role })
    module.experiments.forEach((experiment, e) => {
      for (const field of ['title', 'summary'] as const) {
        corpus.push({ source: `catalogue ${experiment.id}`, en: experiment[field], id: id[m]!.experiments[e]![field], ja: ja[m]!.experiments[e]![field] })
      }
    })
  })
  for (const page of PAGES) {
    for (const text of page.strings) {
      corpus.push({ source: page.id, en: text, id: page.localize(text, 'id'), ja: page.localize(text, 'ja') })
    }
    const [en, idCards, jaCards] = (['en', 'id', 'ja'] as const).map((locale) => localizePredictions(page.id, page.predictions, locale).map(predictionTexts))
    en!.forEach((texts, p) => texts.forEach((text, i) => corpus.push({ source: `${page.id} prediction`, en: text, id: idCards![p]![i]!, ja: jaCards![p]![i]! })))
  }
  return corpus
}
