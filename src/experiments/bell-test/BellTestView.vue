<script setup lang="ts">
import { computed, ref, shallowRef, useId } from 'vue'
import { useRoute } from 'vue-router'
import ExperimentGuide from '@/components/ExperimentGuide.vue'
import MathFormula from '@/components/MathFormula.vue'
import MeaningStatements from '@/components/MeaningStatements.vue'
import PredictionCard from '@/components/PredictionCard.vue'
import ResultKind from '@/components/ResultKind.vue'
import ShareExperiment from '@/components/ShareExperiment.vue'
import { useLevel } from '@/composables/useLevel'
import { useLocale } from '@/composables/useLocale'
import { queryNumber, snapToRange, useQuerySync } from '@/composables/useQuerySync'
import { experimentEyebrow } from '@/i18n/experiment-metadata'
import { localizePredictions } from '@/i18n/experiment-content'
import { fixed, formatNumber, texNumber } from '@/i18n/formatters'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import { translate } from '@/i18n/messages'
import { atLeast, isLevel } from '@/levels'
import { IMPLEMENTED_EXPERIMENTS } from '@/modules'
import { SISTER_APPS, glassQubitLessonUrl } from '@/family'
import { LOCAL_BOUND, TSIRELSON_BOUND, chsh, createRandom, freshSeed, isSeed, type AnswerCard, type Sign } from '@/physics'
import { linePath, linearScale } from '@/experiments/plot'
import { localizeBellTestText } from './copy'
import { MEANING } from './meaning'
import {
  ANGLE, COMBINATIONS, DEFAULTS, SOURCES, cardFromText, cardToText, isSource, measuredCorrelation, measuredS, modelCorrelations, sameSetup, sendPairs, spreadOfS, tally,
  type Angles, type Look, type PairRun, type Source,
} from './model'
import { PREDICTIONS, modelBearsOn, REQUIRED_PER_COMBINATION } from './predictions'
import { modelMayShow, openPredictions } from '@/experiments/prediction'
import {
  AGREEING_TRIALS, EXPECTED_S, MEASURED_S, MEASURED_S_SD, MEASUREMENT_HOURS, P_VALUE_COMPLETE, P_VALUE_CONVENTIONAL, SEPARATION_M, SPACELIKE_WINDOW_US, TRIALS, iValue,
} from './published'

/**
 * A Bell test: pairs of spin-½ particles measured by Alice and Bob, each at
 * one of two angles chosen at random for every pair, from the singlet or from
 * one of two local models (model.ts, src/physics/bell.ts), with the
 * published loophole-free test of Hensen et al. (published.ts).
 */
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((experiment) => experiment.id === 'bell-test')!
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeBellTestText(value, locale.value)
/** A translated sentence with {name} slots, filled with values already formatted for the learner’s language. */
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
// The sister app's lessons where entangled pairs continue as qubits (docs/product/FAMILY.md)
const bellPairLessonUrl = computed(() => glassQubitLessonUrl('bell-pair', locale.value))
const correlationLessonUrl = computed(() => glassQubitLessonUrl('correlation-vs-entanglement', locale.value))

const source = ref<Source>(isSource(route.query.source) ? route.query.source : DEFAULTS.source)
const aliceA = ref(snapToRange(route.query.a, ANGLE, DEFAULTS.angles.alice[0]))
const aliceA2 = ref(snapToRange(route.query.a2, ANGLE, DEFAULTS.angles.alice[1]))
const bobB = ref(snapToRange(route.query.b, ANGLE, DEFAULTS.angles.bob[0]))
const bobB2 = ref(snapToRange(route.query.b2, ANGLE, DEFAULTS.angles.bob[1]))
const card = ref<AnswerCard>(cardFromText(route.query.card) ?? DEFAULTS.card)
const readSeed = (value: unknown): number | null => (typeof value === 'string' && /^\d+$/.test(value) && isSeed(Number(value)) ? Number(value) : null)
const seed = ref(readSeed(route.query.seed) ?? freshSeed())
// Whether the published measurement is shown is part of what a shared link shows: data=hensen.
const published = ref(route.query.data === 'hensen')
if (isLevel(route.query.level)) level.value = route.query.level

// One generator per seed: the same seed and the same presses replay the same pairs.
let random = createRandom(seed.value)
const runs = shallowRef<PairRun[]>([])
function startAgain(next: number): void {
  seed.value = next
  random = createRandom(next)
  runs.value = []
}
useQuerySync({
  sources: [source, aliceA, aliceA2, bobB, bobB2, card, seed, level, published],
  write: () => ({
    level: level.value,
    source: source.value,
    a: queryNumber(aliceA.value),
    a2: queryNumber(aliceA2.value),
    b: queryNumber(bobB.value),
    b2: queryNumber(bobB2.value),
    ...(source.value === 'cards' ? { card: cardToText(card.value) } : {}),
    seed: String(seed.value),
    ...(published.value ? { data: 'hensen' } : {}),
  }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    if (isSource(query.source)) source.value = query.source
    aliceA.value = snapToRange(query.a, ANGLE, aliceA.value)
    aliceA2.value = snapToRange(query.a2, ANGLE, aliceA2.value)
    bobB.value = snapToRange(query.b, ANGLE, bobB.value)
    bobB2.value = snapToRange(query.b2, ANGLE, bobB2.value)
    card.value = cardFromText(query.card) ?? card.value
    if (query.data === 'hensen') published.value = true
    const next = readSeed(query.seed)
    if (next !== null && next !== seed.value) startAgain(next)
  },
})

const angles = computed<Angles>(() => ({ alice: [aliceA.value, aliceA2.value], bob: [bobB.value, bobB2.value] }))
function useBestAngles(): void {
  ;[aliceA.value, aliceA2.value] = DEFAULTS.angles.alice
  ;[bobB.value, bobB2.value] = DEFAULTS.angles.bob
}
function setAnswer(side: 'alice' | 'bob', pick: 0 | 1, answer: Sign): void {
  const next = { alice: [...card.value.alice], bob: [...card.value.bob] } as { alice: [Sign, Sign]; bob: [Sign, Sign] }
  next[side][pick] = answer
  card.value = next
}
function send(count: number): void {
  runs.value = [...runs.value, sendPairs(source.value, angles.value, card.value, count, random)]
}

// Everything the predictions can see: the runs of pairs, and whether the published measurement was shown.
const looks = computed<Look[]>(() => [...runs.value, ...(published.value ? [{ published: 'hensen' as const }] : [])])
const predictions = computed(() => localizePredictions('bell-test', PREDICTIONS, locale.value).filter((prediction) => atLeast(level.value, prediction.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((prediction) => [prediction.id, prediction.evidence(looks.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((prediction) => {
  const hint = prediction.hint?.(looks.value) ?? null
  return [prediction.id, hint === null ? null : tx(hint)]
})))
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// What the learner sees: the pairs sent with the source and settings as they are now.
const setup = computed(() => ({ source: source.value, angles: angles.value, card: card.value }))
const here = computed(() => runs.value.filter((run) => sameSetup(run, setup.value)))
const pairs = computed(() => here.value.flatMap((run) => run.pairs))
const tallies = computed(() => tally(pairs.value))
const model = computed(() => modelCorrelations(source.value, angles.value, card.value))
const sMeasured = computed(() => measuredS(tallies.value))
const sModel = computed(() => chsh(model.value))
const sSpread = computed(() => spreadOfS(model.value, tallies.value))
// Model values wait for the evidence: hidden while a prediction about this source is open.
const open = computed(() => openPredictions(PREDICTIONS, looks.value, level.value))
const modelShown = computed(() => modelMayShow(open.value, modelBearsOn(source.value, angles.value)))
const boundShown = computed(() => modelMayShow(open.value, ['chsh']))
const total = computed(() => runs.value.reduce((sum, run) => sum + run.pairs.length, 0))
const aliceUp = computed(() => (pairs.value.length ? pairs.value.filter((p) => p.x === 1).length / pairs.value.length : null))
const bobUp = computed(() => (pairs.value.length ? pairs.value.filter((p) => p.y === 1).length / pairs.value.length : null))
const required = computed(() => (source.value === 'direction' ? REQUIRED_PER_COMBINATION.direction : REQUIRED_PER_COMBINATION.chsh))

const settingName = (side: 'alice' | 'bob', pick: 0 | 1) => (side === 'alice' ? (pick ? 'a′' : 'a') : pick ? 'b′' : 'b')
const rows = computed(() => COMBINATIONS.map(([i, j], k) => {
  const t = tallies.value[k]!
  const alice = angles.value.alice[i]
  const bob = angles.value.bob[j]
  const ups = pairs.value.filter((p) => p.alice === i && p.bob === j && p.x === 1).length
  return {
    names: `${settingName('alice', i)}, ${settingName('bob', j)}`,
    alice,
    bob,
    pairs: t.pairs,
    same: t.same,
    measured: measuredCorrelation(t),
    model: model.value[k]!,
    aliceUp: t.pairs ? ups / t.pairs : null,
    difference: separation(alice, bob),
  }
}))

/** The angle between two analysers, folded into 0° to 180°. */
function separation(a: number, b: number): number {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

// The apparatus: Alice on the left, the source in the middle, Bob on the right; each analyser’s two settings drawn as arrows from vertical.
const arrow = (cx: number, degrees: number, length = 34) => {
  const r = (degrees * Math.PI) / 180
  return { x1: cx, y1: 70, x2: cx + length * Math.sin(r), y2: 70 - length * Math.cos(r) }
}
const sourceLabels = computed<Record<Source, string>>(() => ({ entangled: tx('Entangled pairs'), direction: tx('Hidden direction'), cards: tx('Answer cards') }))
const apparatusLabel = computed(() => txf('A source in the middle sends one particle of each pair to Alice, whose analyser is set to {a}° or {a2}°, and the other to Bob, whose analyser is set to {b}° or {b2}°. Source: {source}.', {
  a: formatNumber(aliceA.value), a2: formatNumber(aliceA2.value), b: formatNumber(bobB.value), b2: formatNumber(bobB2.value), source: sourceLabels.value[source.value],
}))

// The correlation against the angle between the analysers, with both models’ curves and the four measured points.
const W = 460
const corrX = linearScale([0, 180], [52, W - 14])
const corrY = linearScale([-1, 1], [176, 14])
const degreesGrid = Array.from({ length: 61 }, (_, k) => k * 3)
const quantumPath = linePath(degreesGrid.map((d) => [d, -Math.cos((d * Math.PI) / 180)] as const), corrX, corrY)
const localPath = linePath([[0, -1], [180, 1]], corrX, corrY)
const xTicks = [0, 45, 90, 135, 180]
const yTicks = [-1, -0.5, 0, 0.5, 1]
const plotted = computed(() => rows.value.filter((row) => row.measured !== null))
const correlationLabel = computed(() => txf('Correlation against the angle between the analysers, with the quantum curve −cos(a − b) and the hidden-direction straight line; {count} of the four combinations have measured points', { count: formatNumber(plotted.value.length) }))

// The latest pairs, newest first.
const RECENT = 8
const recent = computed(() => pairs.value.slice(-RECENT).reverse().map((p) => ({ alice: angles.value.alice[p.alice], bob: angles.value.bob[p.bob], x: p.x, y: p.y })))
const result = (s: Sign) => (s === 1 ? tx('up') : tx('down'))

// The published measurement on the same scale as the learner’s |S|.
const sX = linearScale([0, 3], [24, W - 24])
const sTicks = [0, 1, 2, 3]
const publishedLabel = computed(() => txf('The measured S, {value} ± {sd}, on a line from 0 to 3, beside the local limit 2 and the quantum limit 2√2', { value: fixed(MEASURED_S, 2), sd: fixed(MEASURED_S_SD, 2) }))

const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const seedText = computed(() => formatNumber(seed.value, { useGrouping: false }))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
const sides = [['alice', 0], ['alice', 1], ['bob', 0], ['bob', 1]] as const
const sliders = computed(() => [
  { key: 'a', label: tx('Alice’s first angle, a'), model: aliceA },
  { key: 'a2', label: tx('Alice’s second angle, a′'), model: aliceA2 },
  { key: 'b', label: tx('Bob’s first angle, b'), model: bobB },
  { key: 'b2', label: tx('Bob’s second angle, b′'), model: bobB2 },
])
const answerLabel = (side: 'alice' | 'bob', pick: 0 | 1) => (side === 'alice' ? txf('Alice’s answer at {setting}', { setting: settingName(side, pick) }) : txf('Bob’s answer at {setting}', { setting: settingName(side, pick) }))
const firstRow = computed(() => rows.value[0]!)
</script>

<template>
  <article class="lesson container bell-lab">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Send pairs of particles to Alice and Bob, who each measure theirs at one of two angles chosen at random. Predict how strongly their results agree, then compare entangled pairs with models in which each particle carries its answers.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('Entangled pairs agree in a way that no local model can match, yet neither side can use them to send a message.')"
      :prompt="tx('If two gloves are packed in separate boxes, finding the left one tells you the other is right. Is entanglement just that?')"
      :action="tx('Lock in a prediction, choose a source and the four angles, and send pairs in batches. Watch each correlation and the score S as the pairs add up.')"
      :reflect="tx('What would a source have to do to score above 2, and what would that mean for the particles?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. Each result is random, so each explanation unlocks only when enough pairs have been measured to tell the options apart.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="simulated" />
      <div class="experiment-grid">
        <div class="card results">
          <strong>{{ tx('The apparatus') }}</strong>
          <svg class="apparatus" viewBox="0 0 600 130" role="img" :aria-label="apparatusLabel">
            <line class="beam" x1="132" y1="70" x2="268" y2="70" />
            <line class="beam" x1="332" y1="70" x2="468" y2="70" />
            <circle class="source" cx="300" cy="70" r="26" />
            <circle class="analyser" cx="90" cy="70" r="40" />
            <circle class="analyser" cx="510" cy="70" r="40" />
            <line v-bind="arrow(90, aliceA)" class="setting" />
            <line v-bind="arrow(90, aliceA2)" class="setting second" />
            <line v-bind="arrow(510, bobB)" class="setting" />
            <line v-bind="arrow(510, bobB2)" class="setting second" />
            <text class="part-label" x="90" y="126" text-anchor="middle">{{ tx('Alice’s analyser') }}</text>
            <text class="part-label" x="300" y="122" text-anchor="middle">{{ tx('Source') }}</text>
            <text class="part-label" x="510" y="126" text-anchor="middle">{{ tx('Bob’s analyser') }}</text>
          </svg>
          <p class="small muted">{{ tx('Each analyser shows its two settings: the solid arrow is a or b, the dashed one a′ or b′. For each pair, each side picks one of its two settings at random.') }}</p>
          <div class="table-scroll" role="region" tabindex="0" :aria-label="tx('Results for each combination of settings')">
            <table class="data-table">
              <caption>{{ tx('Results for each combination of settings') }}</caption>
              <thead>
                <tr>
                  <th scope="col">{{ tx('Settings') }}</th><th scope="col">{{ tx('Angles') }}</th><th scope="col">{{ tx('Pairs') }}</th><th scope="col">{{ tx('Same results') }}</th>
                  <th scope="col">{{ tx('Correlation E') }}</th><th v-if="intermediate" scope="col">{{ tx('Model E') }}</th><th scope="col">{{ tx('Alice’s fraction of up') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in rows" :key="row.names">
                  <th scope="row">{{ row.names }}</th><td>{{ formatNumber(row.alice) }}°, {{ formatNumber(row.bob) }}°</td><td>{{ formatNumber(row.pairs) }}</td><td>{{ formatNumber(row.same) }}</td>
                  <td>{{ row.measured === null ? '—' : fixed(row.measured, 2) }}</td><td v-if="intermediate">{{ modelShown ? fixed(row.model, 2) : '—' }}</td><td>{{ row.aliceUp === null ? '—' : fixed(row.aliceUp, 2) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="small muted">{{ tx('The correlation E is the fraction of pairs with the same results minus the fraction with opposite results: −1 when they always differ, +1 when they always agree.') }}</p>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Score S = E(a, b) − E(a, b′) + E(a′, b) + E(a′, b′), measured') }}</span><strong>{{ sMeasured === null ? '—' : fixed(sMeasured, 2) }}</strong></div>
            <div><span>{{ tx('Size of the measured score, |S|') }}</span><strong>{{ sMeasured === null ? '—' : fixed(Math.abs(sMeasured), 2) }}</strong></div>
            <div><span>{{ tx('Limit for answers fixed in advance') }}</span><strong>{{ formatNumber(LOCAL_BOUND) }}</strong></div>
            <div><span>{{ tx('Pairs with this source and these settings') }}</span><strong>{{ formatNumber(pairs.length) }}</strong></div>
            <div><span>{{ tx('Alice’s fraction of up, every combination') }}</span><strong>{{ aliceUp === null ? '—' : fixed(aliceUp, 2) }}</strong></div>
            <div><span>{{ tx('Bob’s fraction of up, every combination') }}</span><strong>{{ bobUp === null ? '—' : fixed(bobUp, 2) }}</strong></div>
            <template v-if="intermediate">
              <div><span>{{ tx('Model score S') }}</span><strong>{{ modelShown ? fixed(sModel, 2) : '—' }}</strong></div>
              <div><span>{{ tx('Expected spread of S, √(Σ(1 − E²)/n)') }}</span><strong>{{ sSpread === null || !modelShown ? '—' : fixed(sSpread, 2) }}</strong></div>
            </template>
            <template v-if="advanced">
              <div><span>{{ tx('Largest score quantum mechanics allows, 2√2') }}</span><strong>{{ boundShown ? fixed(TSIRELSON_BOUND, 3) : '—' }}</strong></div>
              <div><span>{{ tx('Pairs per combination that decide the score at the best angles') }}</span><strong>{{ formatNumber(required) }}</strong></div>
            </template>
            <div class="wide"><span>{{ tx('Pairs with every source and setting') }}</span><strong>{{ formatNumber(total) }}</strong></div>
          </div>
          <p v-if="intermediate && !(modelShown && (boundShown || !advanced))" class="small muted">{{ section('experiment.modelWaits') }}</p>
          <strong>{{ tx('Correlation against the angle between the analysers') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 214`" role="img" :aria-label="correlationLabel">
            <line class="axis" :x1="corrX(0)" :y1="corrY(0)" :x2="corrX(180)" :y2="corrY(0)" />
            <line class="axis" :x1="corrX(0)" :y1="corrY(-1)" :x2="corrX(0)" :y2="corrY(1)" />
            <path class="curve" :d="quantumPath" />
            <path class="curve-dashed" :d="localPath" />
            <circle v-for="row in plotted" :key="row.names" class="dot-alt" :cx="corrX(row.difference)" :cy="corrY(row.measured!)" r="5" />
            <text v-for="t in xTicks" :key="`x${t}`" class="tick" :x="corrX(t)" y="194" text-anchor="middle">{{ formatNumber(t) }}°</text>
            <text v-for="t in yTicks" :key="`y${t}`" class="tick" x="44" :y="corrY(t) + 4" text-anchor="end">{{ fixed(t, 1) }}</text>
            <text class="axis-title" :x="corrX(90)" y="212" text-anchor="middle">{{ tx('Angle between the analysers; the vertical axis is the correlation E') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i></i>{{ tx('Quantum prediction for entangled pairs, −cos(a − b)') }}</span>
            <span><i class="dashed"></i>{{ tx('Hidden-direction model') }}</span>
            <span><i class="key-dot"></i>{{ tx('Measured, this source and these settings') }}</span>
          </p>
          <div v-if="recent.length" class="table-scroll" role="region" tabindex="0" :aria-label="tx('The latest pairs, newest first')">
            <table class="data-table recent">
              <caption>{{ tx('The latest pairs, newest first') }}</caption>
              <thead><tr><th scope="col">{{ tx('Alice’s angle') }}</th><th scope="col">{{ tx('Alice’s result') }}</th><th scope="col">{{ tx('Bob’s angle') }}</th><th scope="col">{{ tx('Bob’s result') }}</th></tr></thead>
              <tbody>
                <tr v-for="(p, i) in recent" :key="i"><td>{{ formatNumber(p.alice) }}°</td><td>{{ result(p.x) }}</td><td>{{ formatNumber(p.bob) }}°</td><td>{{ result(p.y) }}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <aside class="card controls">
          <strong :id="`${id}-source`">{{ tx('Source') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-source`">
            <button v-for="option in SOURCES" :key="option" type="button" class="btn btn-small" :aria-pressed="source === option" @click="source = option">{{ sourceLabels[option] }}</button>
          </div>
          <p v-if="source === 'direction'" class="small muted">{{ tx('Each pair shares a hidden direction chosen at random; each particle answers up if its analyser is within 90° of it, Bob’s answer reversed.') }}</p>
          <template v-if="source === 'cards'">
            <p class="small muted">{{ tx('Each pair carries this card. The source flips every answer on it at random for each pair, so each side alone sees up and down equally often.') }}</p>
            <div v-for="[side, pick] in sides" :key="`${side}${pick}`" class="answer">
              <span :id="`${id}-${side}${pick}`">{{ answerLabel(side, pick) }}</span>
              <div class="toggle-group" role="group" :aria-labelledby="`${id}-${side}${pick}`">
                <button type="button" class="btn btn-small" :aria-pressed="card[side][pick] === 1" @click="setAnswer(side, pick, 1)">{{ tx('up') }}</button>
                <button type="button" class="btn btn-small" :aria-pressed="card[side][pick] === -1" @click="setAnswer(side, pick, -1)">{{ tx('down') }}</button>
              </div>
            </div>
          </template>
          <template v-for="slider in sliders" :key="slider.key">
            <label class="control-label" :for="`${id}-${slider.key}`">
              <span>{{ slider.label }}</span>
              <strong>{{ formatNumber(slider.model.value) }}°</strong>
            </label>
            <input :id="`${id}-${slider.key}`" v-model.number="slider.model.value" type="range" v-bind="ANGLE" />
          </template>
          <button class="btn" type="button" @click="useBestAngles">{{ tx('Set the angles to 0°, 90°, 45° and 135°') }}</button>
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="send(1)">{{ tx('Send 1 pair') }}</button>
            <button class="btn btn-primary" type="button" @click="send(10)">{{ tx('Send 10 pairs') }}</button>
            <button class="btn btn-primary" type="button" @click="send(100)">{{ tx('Send 100 pairs') }}</button>
            <button class="btn btn-primary" type="button" @click="send(1000)">{{ tx('Send 1000 pairs') }}</button>
          </div>
          <button class="btn" type="button" @click="startAgain(freshSeed())">{{ tx('Start again with a new random seed') }}</button>
          <p class="small muted"><span>{{ tx('Random seed') }}</span> <strong class="seed">{{ seedText }}</strong></p>
          <p class="small muted">{{ tx('The same seed and the same presses give the same pairs. A shared link carries the seed, so a class can replay one sample together.') }}</p>
        </aside>
      </div>
      <div class="card published">
        <h3 id="published-title">{{ tx('Published measurement: Hensen and colleagues, 2015, electron spins 1.3 km apart') }}</h3>
        <ResultKind kind="published" />
        <p>{{ tx('Hensen and colleagues entangled two electron spins in diamond, in laboratories 1.3 km apart, and closed the loopholes that earlier tests had left open. Predict their score before you look.') }}</p>
        <button v-if="!published" type="button" class="btn btn-primary" @click="published = true">{{ tx('Show the published measurement') }}</button>
        <template v-else>
          <div class="readouts">
            <div><span>{{ tx('Measured score S') }}</span><strong>{{ fixed(MEASURED_S, 2) }} ± {{ fixed(MEASURED_S_SD, 2) }}</strong></div>
            <div><span>{{ tx('Trials, all counted') }}</span><strong>{{ formatNumber(TRIALS) }}</strong></div>
            <div><span>{{ tx('Measurement time, hours') }}</span><strong>{{ formatNumber(MEASUREMENT_HOURS) }}</strong></div>
            <div><span>{{ tx('Score expected from the prepared state') }}</span><strong>{{ fixed(EXPECTED_S.value, 2) }} ± {{ fixed(EXPECTED_S.uncertainty, 2) }}</strong></div>
            <div><span>{{ tx('Distance between the laboratories, m') }}</span><strong>{{ formatNumber(SEPARATION_M) }}</strong></div>
            <div><span>{{ tx('Time light takes to cross it, µs') }}</span><strong>{{ fixed(SPACELIKE_WINDOW_US, 2) }}</strong></div>
            <div><span>{{ tx('Chance of a violation this large from a local model, complete analysis') }}</span><strong>{{ fixed(P_VALUE_COMPLETE, 3) }}</strong></div>
            <div><span>{{ tx('The same, assuming independent trials') }}</span><strong>{{ fixed(P_VALUE_CONVENTIONAL, 3) }}</strong></div>
            <div v-if="intermediate" class="wide"><span>{{ txf('Trials that met the winning condition: {count} of {total}, giving 8(k/n − ½)', { count: formatNumber(AGREEING_TRIALS), total: formatNumber(TRIALS) }) }}</span><strong>{{ fixed(iValue(AGREEING_TRIALS, TRIALS), 2) }}</strong></div>
          </div>
          <strong>{{ tx('Where the measured score lies') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 100`" role="img" :aria-label="publishedLabel">
            <line class="axis" :x1="sX(0)" y1="60" :x2="sX(3)" y2="60" />
            <line class="marker" :x1="sX(LOCAL_BOUND)" y1="14" :x2="sX(LOCAL_BOUND)" y2="60" />
            <line class="curve-dashed" :x1="sX(TSIRELSON_BOUND)" y1="14" :x2="sX(TSIRELSON_BOUND)" y2="60" />
            <line class="error-bar" :x1="sX(MEASURED_S - MEASURED_S_SD)" y1="37" :x2="sX(MEASURED_S + MEASURED_S_SD)" y2="37" />
            <circle class="dot" :cx="sX(MEASURED_S)" cy="37" r="6" />
            <text v-for="t in sTicks" :key="t" class="tick" :x="sX(t)" y="80" text-anchor="middle">{{ formatNumber(t) }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="key-dot"></i>{{ tx('Measured, with one standard deviation either side') }}</span>
            <span><i class="alt"></i>{{ tx('Limit for answers fixed in advance, 2') }}</span>
            <span><i class="dashed"></i>{{ tx('Quantum limit, 2√2') }}</span>
          </p>
          <p class="small muted">{{ tx('Earlier tests left loopholes: some lost most of their pairs, so the pairs counted might not have been typical; others set the two sides too close together, so a signal could have passed between them. Here a heralding signal marked each trial in which both spins were entangled, every such trial was counted, and the settings were chosen and the results recorded before light could cross from one laboratory to the other.') }}</p>
          <p class="small muted">{{ tx('The simulation above has no losses and no delays, so it has no loopholes to close; this measurement shows that real particles behave as the entangled pairs do when those loopholes are closed.') }}</p>
          <p class="small muted">{{ tx('Source: B. Hensen et al., Nature 526, 682 (2015); values from the authors’ preprint, arXiv:1508.05949v1: the score, trials, hours and p-values on pp. 1 and 6, the distance and time on p. 3, the expected score on p. 5.') }}</p>
        </template>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Correlations and the score') }}</h3>
        <p>{{ tx('Each result is +1 for up and −1 for down. The correlation at one combination of settings is the average of the product of the two results, and the score combines four of them:') }}</p>
        <MathFormula display tex="E(a,b) = \frac{N_{=} - N_{\neq}}{N}, \qquad S = E(a,b) - E(a,b') + E(a',b) + E(a',b')" />
        <p>{{ tx('For entangled pairs, quantum mechanics predicts a correlation that depends only on the angle between the analysers. At the first combination of settings now chosen:') }}</p>
        <MathFormula display :tex="`E(a,b) = -\\cos(a - b) = -\\cos ${texNumber(firstRow.difference)}^\\circ = ${texNumber(-Math.cos((firstRow.difference * Math.PI) / 180), 3)}`" />
        <p>{{ tx('Answers fixed in advance keep |S| at or below 2, apart from chance in a short run. Entangled pairs reach 2√2 ≈ 2.83 at 0°, 90°, 45° and 135°.') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('The singlet and its probabilities') }}</h3>
          <p>{{ tx('The pair is prepared in the singlet, a state of the two spins together that is not a state of each one separately. The Born rule gives the probability that the two results agree:') }}</p>
          <MathFormula display tex="|\psi^-\rangle = \tfrac{1}{\sqrt{2}}\left(|{\uparrow}{\downarrow}\rangle - |{\downarrow}{\uparrow}\rangle\right), \qquad P(x = y) = \sin^2\tfrac{a-b}{2}, \qquad E = 1 - 2\cos^2\tfrac{a-b}{2} = -\cos(a-b)" />
          <p>{{ tx('Each side alone finds up with probability ½ at every angle, whatever the other side chose, so no message can pass through the choice of settings:') }}</p>
          <MathFormula display tex="P(x = +1) = \sin^2\tfrac{a-b}{2}\cdot\tfrac{1}{2} + \cos^2\tfrac{a-b}{2}\cdot\tfrac{1}{2} = \tfrac{1}{2}" />
          <p>{{ tx('Each correlation measured from n pairs scatters with variance (1 − E²)/n, so the measured score scatters by:') }}</p>
          <MathFormula display tex="\sigma_S = \sqrt{\sum_{k=1}^{4} \frac{1 - E_k^2}{n_k}}" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('Why answers fixed in advance stop at 2') }}</h3>
          <p>{{ tx('If each particle carries answers x, x′ for Alice’s settings and y, y′ for Bob’s, each ±1, then one bracket below is 0 and the other is ±2. Averaging over any mixture of such cards keeps the score within ±2, provided the mixture does not depend on the settings chosen. A local model with random answers can be written as such a mixture, so it obeys the same limit:') }}</p>
          <MathFormula display tex="x y - x y' + x' y + x' y' = x\,(y - y') + x'\,(y + y') = \pm 2 \quad\Rightarrow\quad |S| \le 2" />
          <h3>{{ tx('Why quantum mechanics stops at 2√2') }}</h3>
          <p>{{ tx('With A, A′, B, B′ the spin operators along the four directions, each squaring to the identity, the square of the CHSH operator is bounded, and so is its expectation value (Tsirelson’s bound):') }}</p>
          <MathFormula display tex="\hat{\mathcal{B}} = A\otimes(B - B') + A'\otimes(B + B'), \qquad \hat{\mathcal{B}}^2 = 4\,I - [A, A'] \otimes [B, B'], \qquad |S| \le \sqrt{\|\hat{\mathcal{B}}^2\|} \le 2\sqrt{2}" />
          <p>{{ tx('The score predictions wait for the fewest pairs n in every combination from which the measured |S| lands nearest the true option in at least 95 % of samples, whichever option is true, at n and at every larger number. At the best angles the four correlations are equal in size, so for a true score s the number K of the 4n pairs that raise the score follows a binomial distribution, which gives that chance exactly:') }}</p>
          <MathFormula display tex="P(K) = \binom{4n}{K}\, p^{K} (1-p)^{4n-K}, \qquad p = \frac{1}{2}\left(1 + \frac{s}{4}\right), \qquad |S| = \frac{|2K - 4n|}{n}" />
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('Each pair is two spin-½ particles. The entangled pairs are in the singlet; the analysers are perfect, nothing is lost, and each side picks its setting with a fair coin of its own. The hidden-direction and answer-card sources are local models: every answer is fixed when the pair leaves the source and does not depend on the other side’s setting. Outcomes are drawn by a seeded pseudo-random generator from the Born-rule probabilities or from the model’s rule; they are simulated, not measured.') }}</p>
        <h3>{{ tx('Beyond this module: entangled pairs as qubits') }}</h3>
        <p>{{ tx('The singlet is one of the four Bell states, the simplest entangled states of two qubits. Quantica leaves the general treatment of two-particle systems to its sister app, which builds a Bell pair from two gates in a quantum circuit and shows why results that always match do not, on their own, prove entanglement:') }}</p>
        <ul class="bridge-links">
          <li><a :href="bellPairLessonUrl">{{ txf('{name} · Bell pair', { name: SISTER_APPS.glassQubit.name }) }}</a></li>
          <li><a :href="correlationLessonUrl">{{ txf('{name} · Correlation is not entanglement', { name: SISTER_APPS.glassQubit.name }) }}</a></li>
        </ul>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next on the roadmap: the energy levels and orbitals of atoms.') }}</p>
      <span class="nav-links">
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.experiment-grid { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(230px, .75fr); gap: 16px; align-items: start; }
.results { display: grid; gap: 10px; }
.apparatus { display: block; width: 100%; margin-top: 8px; }
.source { fill: var(--warn); opacity: .75; }
.analyser { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 2; }
.setting { stroke: var(--text); stroke-width: 3; stroke-linecap: round; }
.setting.second { stroke-dasharray: 5 4; }
.beam { stroke: var(--text-muted); stroke-width: 2; stroke-dasharray: 5 3; }
.part-label { fill: var(--text-muted); font-size: 15px; }
.table-scroll { overflow-x: auto; }
.data-table { border-collapse: collapse; font-size: .9rem; font-variant-numeric: tabular-nums; }
.data-table caption { text-align: left; font-weight: 600; padding-bottom: 4px; }
.data-table th, .data-table td { border-bottom: 1px solid var(--border); padding: 4px 10px 4px 0; text-align: right; }
.data-table th { color: var(--text-muted); font-weight: 600; }
.readouts { margin: 4px 0 0; }
.lab-plot { max-width: 560px; }
.lab-plot .error-bar { stroke: var(--accent); stroke-width: 2.5; }
.lab-legend i.key-dot { width: 10px; height: 10px; border: none; border-radius: 50%; background: var(--warn); vertical-align: middle; }
.published .lab-legend i.key-dot { background: var(--accent); }
.controls { display: grid; gap: 10px; }
.answer { display: grid; gap: 4px; font-size: .86rem; }
.control-label { display: flex; justify-content: space-between; gap: 8px; font-size: .86rem; }
.control-label strong { font-variant-numeric: tabular-nums; white-space: nowrap; }
.controls input[type=range] { width: 100%; accent-color: var(--accent); }
.run-buttons { display: grid; gap: 8px; }
.seed { font-variant-numeric: tabular-nums; }
.small { font-size: .85rem; margin: 0; }
.published { margin-top: 14px; display: grid; gap: 10px; justify-items: start; }
.published > * { width: 100%; }
.published > button { width: auto; }
.published h3 { margin: 0; }
.nav-links { display: inline-flex; flex-wrap: wrap; gap: 16px; }
@media (max-width: 760px) {
  .experiment-grid { grid-template-columns: 1fr; }
}
</style>
