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
import { TEMPLATE_EXPERIMENT } from '@/modules'
import {
  binomialStandardError, bornProbabilities, complex, createRandom, eventsToDistinguish, freshSeed, isSeed, sampleSequence,
  type Ket,
} from '@/physics'
import { localizeTemplateText } from './copy'
import { MEANING } from './meaning'
import { PREDICTIONS, type MeasurementRun, type Outcome } from './predictions'

/**
 * The template experiment: one two-outcome measurement, repeated. It shows
 * every shared part of an experiment page working together, and is the page
 * to copy when starting a new experiment (docs/engineering/ARCHITECTURE.md).
 */
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeTemplateText(value, locale.value)
/** A translated sentence with {name} slots, filled with values already formatted for the learner’s language. */
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)

/** P(up), the probability of up in each event. */
const P = { min: 0.05, max: 0.95, step: 0.05 }
const p = ref(snapToRange(route.query.p, P, 0.5))
const readSeed = (value: unknown): number | null => (typeof value === 'string' && /^\d+$/.test(value) && isSeed(Number(value)) ? Number(value) : null)
const seed = ref(readSeed(route.query.seed) ?? freshSeed())
if (isLevel(route.query.level)) level.value = route.query.level

// One generator per seed: the same seed and the same presses replay the same outcomes.
let random = createRandom(seed.value)
const runs = shallowRef<MeasurementRun[]>([])
function startAgain(next: number): void {
  seed.value = next
  random = createRandom(next)
  runs.value = []
}
useQuerySync({
  sources: [p, seed, level],
  write: () => ({ level: level.value, p: queryNumber(p.value), seed: String(seed.value) }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    p.value = snapToRange(query.p, P, p.value)
    const next = readSeed(query.seed)
    if (next !== null && next !== seed.value) startAgain(next)
  },
})

// The model: a state with amplitudes √P and √(1 − P), measured in the up/down basis.
// Model values wait for the evidence (openPredictions and modelMayShow in prediction.ts). Here P is the
// learner's own setting, stated in each question, so the model line answers nothing and always shows.
const UP: Ket = [complex(1), complex(0)]
const DOWN: Ket = [complex(0), complex(1)]
const state = computed<Ket>(() => [complex(Math.sqrt(p.value)), complex(Math.sqrt(1 - p.value))])
const probabilities = computed(() => bornProbabilities(state.value, [UP, DOWN]))
function run(events: number): void {
  const outcomes = sampleSequence(probabilities.value, events, random) as Outcome[]
  runs.value = [...runs.value, { p: p.value, outcomes }]
}

const predictions = computed(() => localizePredictions('template', PREDICTIONS, locale.value).filter((prediction) => atLeast(level.value, prediction.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((prediction) => [prediction.id, prediction.evidence(runs.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((prediction) => {
  const hint = prediction.hint?.(runs.value) ?? null
  return [prediction.id, hint === null ? null : tx(hint)]
})))
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// What the learner sees: the events at the current setting.
const here = computed(() => runs.value.filter((r) => Math.abs(r.p - p.value) < 1e-9).flatMap((r) => r.outcomes))
const total = computed(() => runs.value.reduce((sum, r) => sum + r.outcomes.length, 0))
const events = computed(() => here.value.length)
const ups = computed(() => here.value.filter((o) => o === 0).length)
const fraction = computed(() => (events.value ? ups.value / events.value : null))
const spread = computed(() => (events.value ? binomialStandardError(p.value, events.value) : null))
const STRIP = 40
const latest = computed(() => here.value.slice(-STRIP))
const latestUps = computed(() => latest.value.filter((o) => o === 0).length)
const toTellFromHalf = computed(() => (Math.abs(p.value - 0.5) < 1e-9 ? null : eventsToDistinguish(p.value, 0.5)))

// The frequency bar: 0 to 1, with P marked, the ±σ band and the observed fraction.
const x = (value: number) => 20 + 560 * value
const band = computed(() => (spread.value === null ? null : { from: x(Math.max(0, p.value - spread.value)), to: x(Math.min(1, p.value + spread.value)) }))
const barLabel = computed(() =>
  fraction.value === null
    ? txf('Fraction of ups: no events yet at P(up) = {p}', { p: fixed(p.value, 2) })
    : txf('Fraction of ups {fraction} after {events} events at P(up) = {p}', { fraction: fixed(fraction.value, 3), events: formatNumber(events.value), p: fixed(p.value, 2) }),
)
const stripLabel = computed(() =>
  txf('Latest {events} outcomes, oldest first: {up} up, {down} down', { events: formatNumber(latest.value.length), up: formatNumber(latestUps.value), down: formatNumber(latest.value.length - latestUps.value) }),
)
const title = computed(() => getLocalizedExperiment(TEMPLATE_EXPERIMENT, locale.value).title)
const seedText = computed(() => formatNumber(seed.value, { useGrouping: false }))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
</script>

<template>
  <article class="lesson container template-lab">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(TEMPLATE_EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Prepare the same state again and again and measure it: each event comes out up or down. Predict what the outcomes will look like, then collect enough events to find out.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('A single outcome cannot be predicted; the frequency of many outcomes can.')"
      :prompt="tx('If up has probability 0.7, what would make you confident that a sample agrees with that, and how many events would it take?')"
      :action="tx('Lock in a prediction, set P(up), and run events in batches. Watch the strip of outcomes and the fraction of ups.')"
      :reflect="tx('Why does the card wait for enough events before it shows the explanation?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. Outcomes are random, so each explanation unlocks only when you have collected enough events to tell the options apart.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="simulated" />
      <div class="experiment-grid">
        <div class="card results">
          <strong>{{ tx('Outcomes at this setting') }}</strong>
          <p class="strip" role="img" :aria-label="stripLabel">
            <span v-for="(outcome, i) in latest" :key="i" aria-hidden="true" :class="outcome === 0 ? 'up' : 'down'">{{ outcome === 0 ? '↑' : '↓' }}</span>
            <span v-if="!latest.length" class="muted">{{ tx('Run events to see their outcomes here.') }}</span>
          </p>
          <svg class="bar" viewBox="0 0 600 76" role="img" :aria-label="barLabel">
            <line class="axis" x1="20" y1="40" x2="580" y2="40" />
            <rect v-if="band && intermediate" class="band" :x="band.from" y="26" :width="band.to - band.from" height="28" rx="4" />
            <line class="model" :x1="x(p)" y1="18" :x2="x(p)" y2="62" />
            <circle v-if="fraction !== null" class="observed" :cx="x(fraction)" cy="40" r="7" />
            <text class="tick" x="20" y="74" text-anchor="start">{{ fixed(0, 1) }}</text>
            <text class="tick" x="300" y="74" text-anchor="middle">{{ fixed(0.5, 1) }}</text>
            <text class="tick" x="580" y="74" text-anchor="end">{{ fixed(1, 1) }}</text>
          </svg>
          <div class="legend">
            <span><i class="legend-model"></i>{{ tx('P(up), from the model') }}</span>
            <span><i class="legend-observed"></i>{{ tx('Fraction of ups observed') }}</span>
            <span v-if="intermediate"><i class="legend-band"></i>{{ tx('Expected spread, ±σ') }}</span>
          </div>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Events at this setting') }}</span><strong>{{ formatNumber(events) }}</strong></div>
            <div><span>{{ tx('Ups') }}</span><strong>{{ formatNumber(ups) }}</strong></div>
            <div><span>{{ tx('Fraction of ups') }}</span><strong>{{ fraction === null ? '—' : fixed(fraction, 3) }}</strong></div>
            <div><span>{{ tx('Events at every setting') }}</span><strong>{{ formatNumber(total) }}</strong></div>
            <template v-if="intermediate">
              <div><span>{{ tx('Expected spread, σ = √(P(1 − P)/N)') }}</span><strong>{{ spread === null ? '—' : fixed(spread, 3) }}</strong></div>
              <div><span>{{ tx('Amplitudes √P and √(1 − P)') }}</span><strong>{{ fixed(Math.sqrt(p), 3) }}, {{ fixed(Math.sqrt(1 - p), 3) }}</strong></div>
            </template>
            <div v-if="advanced" class="wide"><span>{{ tx('Events needed to tell this P(up) from 0.5') }}</span><strong>{{ toTellFromHalf === null ? '—' : formatNumber(toTellFromHalf) }}</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <label class="control-label" :for="`${id}-p`"><span>{{ tx('P(up), the probability of up in each event') }}</span><strong>{{ fixed(p, 2) }}</strong></label>
          <input :id="`${id}-p`" v-model.number="p" type="range" v-bind="P" />
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="run(1)">{{ tx('Run 1 event') }}</button>
            <button class="btn btn-primary" type="button" @click="run(10)">{{ tx('Run 10 events') }}</button>
            <button class="btn btn-primary" type="button" @click="run(100)">{{ tx('Run 100 events') }}</button>
          </div>
          <button class="btn" type="button" @click="startAgain(freshSeed())">{{ tx('Start again with a new random seed') }}</button>
          <p class="small muted"><span>{{ tx('Random seed') }}</span> <strong class="seed">{{ seedText }}</strong></p>
          <p class="small muted">{{ tx('The same seed and the same presses give the same outcomes. A shared link carries the seed, so a class can replay one sample together.') }}</p>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Frequency and spread') }}</h3>
        <p>{{ tx('After N events with N↑ ups, the fraction of ups estimates P(up). Its typical gap from P(up), one standard deviation, shrinks as the number of events grows:') }}</p>
        <MathFormula display :tex="`f = \\frac{N_{\\uparrow}}{N} \\approx P, \\qquad \\sigma = \\sqrt{\\frac{P(1-P)}{N}} = \\sqrt{\\frac{${texNumber(p, 2)} \\times ${texNumber(1 - p, 2)}}{N}}`" />
        <p>{{ tx('Four times as many events halve the typical gap. About 95 % of samples land within 2σ of P(up).') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('Amplitudes and the Born rule') }}</h3>
          <p>{{ tx('The state is a superposition of up and down. The probability of each outcome is the squared magnitude of its amplitude:') }}</p>
          <MathFormula display tex="|\psi\rangle = \sqrt{P}\,|{\uparrow}\rangle + \sqrt{1-P}\,|{\downarrow}\rangle, \qquad P(\uparrow) = |\langle{\uparrow}|\psi\rangle|^2" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('How many events decide') }}</h3>
          <p>{{ tx('The number of ups follows a binomial distribution. A prediction is decided from the fewest events N at which the observed fraction k/N lands nearer the correct probability p than the wrong one q in at least 95 % of samples, at N and at every larger number:') }}</p>
          <MathFormula display tex="\Pr(N_{\uparrow} = k) = \binom{N}{k} P^k (1-P)^{N-k}, \qquad \sum_{k:\,|k/N - p| \,<\, |k/N - q|} \binom{N}{k}\, p^{k} (1-p)^{N-k} \;\ge\; 0.95" />
          <p>{{ tx('The prediction cards use this rule: each statistical card says how many events it needs, and waits for them.') }}</p>
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('Every event is prepared in the same state and measured in the up/down basis by a perfect detector, with no losses or noise. The outcomes are drawn by a seeded pseudo-random generator from the Born-rule probabilities; they are simulated, not measured.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('This page is the template for new experiments. Copy its folder, replace the model, the predictions and the text, and keep the sections in the same order.') }}</p>
      <span class="nav-links">
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.experiment-grid { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(230px, .75fr); gap: 16px; align-items: start; }
.strip { display: flex; flex-wrap: wrap; gap: 3px; min-height: 34px; margin: 12px 0; padding: 6px 8px; border-radius: var(--radius-sm); background: var(--surface-2); font-size: 1.05rem; line-height: 1.4; }
.strip .up { color: var(--accent); font-weight: 700; }
.strip .down { color: var(--warn); font-weight: 700; }
.bar { display: block; width: 100%; max-height: 110px; }
.axis { stroke: var(--border-strong); stroke-width: 2; }
.band { fill: var(--accent-soft); stroke: var(--accent); stroke-dasharray: 4 3; }
.model { stroke: var(--text); stroke-width: 3; }
.observed { fill: var(--warn); stroke: var(--surface); stroke-width: 2; }
.tick { fill: var(--text-muted); font-size: 13px; }
.legend { display: flex; flex-wrap: wrap; gap: 12px; font-size: .78rem; color: var(--text-muted); }
.legend span { display: flex; align-items: center; gap: 6px; }
.legend i { display: inline-block; width: 14px; height: 14px; }
.legend-model { width: 3px !important; background: var(--text); }
.legend-observed { border-radius: 50%; background: var(--warn); }
.legend-band { border: 1px dashed var(--accent); background: var(--accent-soft); }
.readouts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 14px 0 0; }
.readouts div { padding: 10px; border-radius: 8px; background: var(--surface-2); }
.readouts .wide { grid-column: 1 / -1; }
.readouts span, .readouts strong { display: block; }
.readouts span { color: var(--text-muted); font-size: .78rem; }
.readouts strong { margin-top: 4px; font-variant-numeric: tabular-nums; }
.controls { display: grid; gap: 10px; }
.control-label { display: flex; justify-content: space-between; gap: 8px; font-size: .86rem; }
.control-label strong { font-variant-numeric: tabular-nums; white-space: nowrap; }
.controls input[type=range] { width: 100%; accent-color: var(--accent); }
.run-buttons { display: grid; gap: 8px; }
.seed { font-variant-numeric: tabular-nums; }
.small { font-size: .85rem; margin: 0; }
.nav-links { display: inline-flex; flex-wrap: wrap; gap: 16px; }
@media (max-width: 760px) { .experiment-grid { grid-template-columns: 1fr; } }
</style>
