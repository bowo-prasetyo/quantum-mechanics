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
import { experimentEyebrow, nextExperiment } from '@/i18n/experiment-metadata'
import { localizePredictions } from '@/i18n/experiment-content'
import { fixed, formatNumber, texNumber } from '@/i18n/formatters'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import { translate } from '@/i18n/messages'
import { atLeast, isLevel } from '@/levels'
import { IMPLEMENTED_EXPERIMENTS } from '@/modules'
import { createRandom, freshSeed, isSeed } from '@/physics'
import { areaPath, linearScale, linePath, ticks } from '@/experiments/plot'
import { localizeMeasurementUncertaintyText } from './copy'
import { MEANING } from './meaning'
import {
  BINS, DEFAULTS, HALF_HBAR, HALF_SEPARATION, PACKETS, QUANTITIES, RANGE, WIDTH, binProbabilities, binWidth, exactSpread, histogram, isPackets, isQuantity,
  measureParticles, resultsAt, sampleMean, sampleSpread, type MeasurementRun, type Packets, type Quantity,
} from './model'
import { PREDICTIONS, modelBearsOn } from './predictions'
import { modelMayShow, openPredictions } from '@/experiments/prediction'

/**
 * Measurement and uncertainty: many particles prepared in one state, each
 * measured once for position or momentum, every result drawn from the
 * Born-rule density by a seeded generator (model.ts,
 * src/physics/position-momentum.ts).
 */
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((experiment) => experiment.id === 'measurement-uncertainty')!
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeMeasurementUncertaintyText(value, locale.value)
/** A translated sentence with {name} slots, filled with values already formatted for the learner’s language. */
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)

const packets = ref<Packets>(isPackets(route.query.packets) ? route.query.packets : DEFAULTS.packets)
const width = ref(snapToRange(route.query.width, WIDTH, DEFAULTS.width))
const quantity = ref<Quantity>(isQuantity(route.query.quantity) ? route.query.quantity : DEFAULTS.quantity)
const readSeed = (value: unknown): number | null => (typeof value === 'string' && /^\d+$/.test(value) && isSeed(Number(value)) ? Number(value) : null)
const seed = ref(readSeed(route.query.seed) ?? freshSeed())
const showModel = ref(false)
if (isLevel(route.query.level)) level.value = route.query.level

// One generator per seed: the same seed and the same presses replay the same results.
let random = createRandom(seed.value)
const runs = shallowRef<MeasurementRun[]>([])
function startAgain(next: number): void {
  seed.value = next
  random = createRandom(next)
  runs.value = []
}
useQuerySync({
  sources: [packets, width, quantity, seed, level],
  write: () => ({ level: level.value, packets: packets.value, width: queryNumber(width.value), quantity: quantity.value, seed: String(seed.value) }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    if (isPackets(query.packets)) packets.value = query.packets
    width.value = snapToRange(query.width, WIDTH, width.value)
    if (isQuantity(query.quantity)) quantity.value = query.quantity
    const next = readSeed(query.seed)
    if (next !== null && next !== seed.value) startAgain(next)
  },
})

const setting = computed(() => ({ packets: packets.value, width: width.value }))
function measure(count: number): void {
  runs.value = [...runs.value, measureParticles(setting.value, quantity.value, count, random)]
}

const predictions = computed(() => localizePredictions('measurement-uncertainty', PREDICTIONS, locale.value).filter((prediction) => atLeast(level.value, prediction.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((prediction) => [prediction.id, prediction.evidence(runs.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((prediction) => {
  const hint = prediction.hint?.(runs.value) ?? null
  return [prediction.id, hint === null ? null : tx(hint)]
})))
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// What the learner sees: the results for the state as it is now, one list per quantity.
const results = computed(() => ({ position: resultsAt(runs.value, setting.value, 'position'), momentum: resultsAt(runs.value, setting.value, 'momentum') }))
const stats = computed(() => Object.fromEntries(QUANTITIES.map((q) => [q, { n: results.value[q].length, mean: sampleMean(results.value[q]), spread: sampleSpread(results.value[q]) }])) as Record<Quantity, { n: number; mean: number | null; spread: number | null }>)
const product = computed(() => (stats.value.position.spread === null || stats.value.momentum.spread === null ? null : stats.value.position.spread * stats.value.momentum.spread))
// Model values wait for the evidence: hidden while a prediction about this state is open.
const open = computed(() => openPredictions(PREDICTIONS, runs.value, level.value))
const distributionShown = (q: Quantity) => modelMayShow(open.value, modelBearsOn(setting.value, q))
const spreadsShown = computed(() => modelMayShow(open.value, modelBearsOn(setting.value)))
const modelWaits = computed(() => (showModel.value && intermediate.value && QUANTITIES.some((q) => !distributionShown(q))) || (advanced.value && !spreadsShown.value))
const exact = computed(() => ({ position: exactSpread(setting.value, 'position'), momentum: exactSpread(setting.value, 'momentum') }))
const exactProduct = computed(() => exact.value.position * exact.value.momentum)
const total = computed(() => runs.value.reduce((sum, run) => sum + run.values.length, 0))

const UNITS: Record<Quantity, string> = { position: 'nm', momentum: 'eV/c' }
const DIGITS: Record<Quantity, number> = { position: 2, momentum: 0 }
const show = (value: number | null, q: Quantity) => (value === null ? '—' : `${fixed(value, DIGITS[q])} ${UNITS[q]}`)

// The two histograms: counts per bin, with the model’s expected counts on request.
const W = 600
const plotX = Object.fromEntries(QUANTITIES.map((q) => [q, linearScale([-RANGE[q], RANGE[q]], [52, W - 12])])) as Record<Quantity, ReturnType<typeof linearScale>>
const xTicks = Object.fromEntries(QUANTITIES.map((q) => [q, ticks(-RANGE[q], RANGE[q], 5)])) as Record<Quantity, number[]>
const model = computed(() => Object.fromEntries(QUANTITIES.map((q) => [q, binProbabilities(setting.value, q)])) as Record<Quantity, number[]>)
const plots = computed(() => Object.fromEntries(QUANTITIES.map((q) => {
  const counts = histogram(q, results.value[q])
  const n = results.value[q].length
  const expected = model.value[q].map((p) => p * n)
  const modelShown = showModel.value && intermediate.value && n > 0 && distributionShown(q)
  const yMax = Math.max(1, ...counts, ...(modelShown ? expected : [])) * 1.1
  const y = linearScale([0, yMax], [176, 12])
  const x = plotX[q]
  const w = binWidth(q)
  const centres = expected.map((v, b) => [-RANGE[q] + (b + 0.5) * w, v] as const)
  return [q, {
    bars: counts.map((count, b) => ({ x: x(-RANGE[q] + b * w), width: x(w) - x(0), y: y(count), height: y(0) - y(count) })),
    yTicks: [...new Set(ticks(0, yMax / 1.1, 3).map((v) => Math.round(v)))].map((t) => ({ value: t, y: y(t) })),
    base: y(0),
    modelShown,
    modelPath: linePath(centres, x, y),
    modelArea: areaPath(centres, x, y),
  }]
})) as Record<Quantity, { bars: { x: number; width: number; y: number; height: number }[]; yTicks: { value: number; y: number }[]; base: number; modelShown: boolean; modelPath: string; modelArea: string }>)

const packetLabels = computed<Record<Packets, string>>(() => ({ one: tx('One packet'), two: tx('Two packets') }))
const quantityLabels = computed<Record<Quantity, string>>(() => ({ position: tx('Position'), momentum: tx('Momentum') }))
const stateText = computed(() =>
  packets.value === 'one'
    ? txf('Each particle is prepared in one packet {width} nm wide, centred at 0.', { width: fixed(width.value, 2) })
    : txf('Each particle is prepared in two packets at once, each {width} nm wide, centred at −{a} nm and +{a} nm.', { width: fixed(width.value, 2), a: formatNumber(HALF_SEPARATION) }),
)
const histogramLabels = computed(() => ({
  position: txf('Histogram of {count} position results with this state, from {from} nm to {to} nm, in {bins} bins', {
    count: formatNumber(stats.value.position.n), from: formatNumber(-RANGE.position), to: formatNumber(RANGE.position), bins: formatNumber(BINS),
  }),
  momentum: txf('Histogram of {count} momentum results with this state, from {from} eV/c to {to} eV/c, in {bins} bins', {
    count: formatNumber(stats.value.momentum.n), from: formatNumber(-RANGE.momentum), to: formatNumber(RANGE.momentum), bins: formatNumber(BINS),
  }),
}))
const axisTitles = computed<Record<Quantity, string>>(() => ({ position: tx('Position x, in nm'), momentum: tx('Momentum p, in eV/c') }))
const plotTitles = computed<Record<Quantity, string>>(() => ({ position: tx('Position results'), momentum: tx('Momentum results') }))

const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const seedText = computed(() => formatNumber(seed.value, { useGrouping: false }))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
const sigmaK = computed(() => 1 / (2 * width.value))
</script>

<template>
  <article class="lesson container mu-lab">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Prepare many particles in exactly the same state and measure each one once, for its position or for its momentum. Predict what the results will be and how the two spreads are related, then measure enough particles to find out.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('Identically prepared particles give different results, and the spreads of position and momentum results trade off against each other.')"
      :prompt="tx('If every particle is prepared in exactly the same way, why should measuring them give different answers?')"
      :action="tx('Lock in a prediction, choose the state and what to measure, and measure particles in batches. Compare the two histograms and their spreads.')"
      :reflect="tx('No particle here had both its position and its momentum measured. What, then, limits the two spreads?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. Each result is random, so each explanation unlocks only when enough particles have been measured to tell the options apart.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="simulated" />
      <div class="experiment-grid">
        <div class="card results">
          <p class="state-text">{{ stateText }}</p>
          <p class="small muted">{{ tx('Each particle is measured once, for position or for momentum, and then discarded. The two histograms come from different particles.') }}</p>
          <template v-for="q in QUANTITIES" :key="q">
            <strong class="plot-title">{{ plotTitles[q] }}</strong>
            <svg class="lab-plot" :class="`plot-${q}`" :viewBox="`0 0 ${W} 228`" role="img" :aria-label="histogramLabels[q]">
              <line class="axis" :x1="plotX[q](-RANGE[q])" :y1="plots[q].base" :x2="plotX[q](RANGE[q])" :y2="plots[q].base" />
              <line class="axis" :x1="plotX[q](-RANGE[q])" y1="12" :x2="plotX[q](-RANGE[q])" :y2="plots[q].base" />
              <path v-if="plots[q].modelShown" class="area model-area" :d="plots[q].modelArea" />
              <rect v-for="(bar, b) in plots[q].bars" :key="b" class="bar" :x="bar.x" :y="bar.y" :width="Math.max(0, bar.width - 0.6)" :height="bar.height" />
              <path v-if="plots[q].modelShown" class="curve-alt" :d="plots[q].modelPath" />
              <text v-for="t in xTicks[q]" :key="t" class="tick" :x="plotX[q](t)" y="199" text-anchor="middle">{{ formatNumber(t) }}</text>
              <text v-for="t in plots[q].yTicks" :key="t.value" class="tick" x="46" :y="t.y + 4" text-anchor="end">{{ formatNumber(t.value) }}</text>
              <text class="axis-title" :x="plotX[q](0)" y="222" text-anchor="middle">{{ axisTitles[q] }}</text>
            </svg>
          </template>
          <p class="lab-legend">
            <span><i class="box"></i>{{ tx('Results per bin') }}</span>
            <span v-if="QUANTITIES.some((q) => plots[q].modelShown)"><i class="alt"></i>{{ tx('Expected from the model') }}</span>
          </p>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Position results with this state') }}</span><strong>{{ formatNumber(stats.position.n) }}</strong></div>
            <div><span>{{ tx('Momentum results with this state') }}</span><strong>{{ formatNumber(stats.momentum.n) }}</strong></div>
            <div><span>{{ tx('Average position') }}</span><strong>{{ show(stats.position.mean, 'position') }}</strong></div>
            <div><span>{{ tx('Average momentum') }}</span><strong>{{ show(stats.momentum.mean, 'momentum') }}</strong></div>
            <div><span>{{ tx('Spread of position results, s_x') }}</span><strong>{{ show(stats.position.spread, 'position') }}</strong></div>
            <div><span>{{ tx('Spread of momentum results, s_p') }}</span><strong>{{ show(stats.momentum.spread, 'momentum') }}</strong></div>
            <template v-if="intermediate">
              <div><span>{{ tx('Product of the spreads, s_x s_p') }}</span><strong>{{ product === null ? '—' : `${fixed(product, 0)} nm eV/c` }}</strong></div>
              <div><span>{{ tx('The least the uncertainty relation allows, ħ/2') }}</span><strong>{{ fixed(HALF_HBAR, 1) }} nm eV/c</strong></div>
            </template>
            <template v-if="advanced">
              <div><span>{{ tx('Model spreads σ_x and σ_p') }}</span><strong>{{ spreadsShown ? `${show(exact.position, 'position')}, ${show(exact.momentum, 'momentum')}` : '—' }}</strong></div>
              <div><span>{{ tx('Model product σ_x σ_p, in units of ħ/2') }}</span><strong>{{ spreadsShown ? fixed(exactProduct / HALF_HBAR, 2) : '—' }}</strong></div>
            </template>
            <div class="wide"><span>{{ tx('Particles measured with every state') }}</span><strong>{{ formatNumber(total) }}</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <strong :id="`${id}-packets`">{{ tx('State') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-packets`">
            <button v-for="option in PACKETS" :key="option" type="button" class="btn btn-small" :aria-pressed="packets === option" @click="packets = option">{{ packetLabels[option] }}</button>
          </div>
          <label class="control-label" :for="`${id}-width`">
            <span>{{ tx('Width of each packet, σ') }}</span>
            <strong>{{ fixed(width, 2) }} nm</strong>
          </label>
          <input :id="`${id}-width`" v-model.number="width" type="range" v-bind="WIDTH" />
          <strong :id="`${id}-quantity`">{{ tx('Measure each particle’s') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-quantity`">
            <button v-for="option in QUANTITIES" :key="option" type="button" class="btn btn-small" :aria-pressed="quantity === option" @click="quantity = option">{{ quantityLabels[option] }}</button>
          </div>
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="measure(1)">{{ tx('Measure 1 particle') }}</button>
            <button class="btn btn-primary" type="button" @click="measure(10)">{{ tx('Measure 10 particles') }}</button>
            <button class="btn btn-primary" type="button" @click="measure(100)">{{ tx('Measure 100 particles') }}</button>
          </div>
          <label v-if="intermediate" class="check"><input v-model="showModel" type="checkbox" /> {{ tx('Show the model’s distribution') }}</label>
          <p v-if="modelWaits" class="small muted">{{ section('experiment.modelWaits') }}</p>
          <button class="btn" type="button" @click="startAgain(freshSeed())">{{ tx('Start again with a new random seed') }}</button>
          <p class="small muted"><span>{{ tx('Random seed') }}</span> <strong class="seed">{{ seedText }}</strong></p>
          <p class="small muted">{{ tx('The same seed and the same presses give the same results. A shared link carries the seed, so a class can replay one sample together.') }}</p>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Probabilities, averages and spreads') }}</h3>
        <p>{{ tx('The Born rule gives the probability of finding the particle between x and x + dx. A histogram of many results approaches this density:') }}</p>
        <MathFormula display tex="P(x \le X < x + \mathrm{d}x) = |\psi(x)|^2\,\mathrm{d}x" />
        <p>{{ tx('The expectation value is the average the results approach, and the spread σ_x is their standard deviation. Neither is the result of a single measurement:') }}</p>
        <MathFormula display tex="\langle x\rangle = \int x\,|\psi(x)|^2\,\mathrm{d}x, \qquad \sigma_x^2 = \langle x^2\rangle - \langle x\rangle^2" />
        <p>{{ tx('The readouts show the sample versions, the average of the results and their standard deviation s, which approach ⟨x⟩ and σ_x as more particles are measured.') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('Momentum and the uncertainty relation') }}</h3>
          <p>{{ tx('The momentum amplitude is the Fourier transform of the position amplitude, with p = ħk. For one Gaussian packet of width σ, the momentum spread is set by the width alone:') }}</p>
          <MathFormula display :tex="`\\phi(k) = \\frac{1}{\\sqrt{2\\pi}}\\int \\psi(x)\\,e^{-ikx}\\,\\mathrm{d}x, \\qquad \\sigma_k = \\frac{1}{2\\sigma} = ${texNumber(sigmaK, 2)}\\ \\mathrm{nm}^{-1}, \\qquad \\sigma_p = \\hbar\\sigma_k`" />
          <p>{{ tx('For every state, the two spreads obey the uncertainty relation; one Gaussian packet reaches the bound exactly. With ħc ≈ 197.3 eV nm, ħ/2 ≈ 98.7 nm eV/c:') }}</p>
          <MathFormula display :tex="`\\sigma_x\\,\\sigma_p \\ge \\frac{\\hbar}{2}, \\qquad \\sigma_x\\,\\sigma_p = ${texNumber(exact.position, 3)}\\ \\mathrm{nm} \\times ${texNumber(exact.momentum, 3)}\\ \\mathrm{eV}/c = ${texNumber(exactProduct / HALF_HBAR, 3)}\\,\\frac{\\hbar}{2}`" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('Two packets: a lower bound, not an equality') }}</h3>
          <p>{{ tx('Two packets at ±a overlap by E = exp(−a²/2σ²). Their momentum amplitudes interfere, which gives bands in momentum and leaves the overall momentum spread almost unchanged:') }}</p>
          <MathFormula display tex="|\phi(k)|^2 = |G(k)|^2\,\frac{1 + \cos 2ka}{1 + E}, \qquad \sigma_x^2 = \sigma^2 + \frac{a^2}{1 + E}, \qquad \sigma_k^2 = \frac{1}{4\sigma^2}\,\frac{1 + E\,(1 - a^2/\sigma^2)}{1 + E}" />
          <p>{{ tx('The bands are dark where cos ka = 0, at p = (n + ½)πħ/a. For a = 3 nm the first is at about 103 eV/c.') }}</p>
          <p>{{ tx('Each card waits for at least 30 results in each sample it needs. A card about where results land also waits for the fewest results n at which a sample, sorted into a few regions, is more likely under the true distribution p than under every other option q in at least 95 % of samples, whichever option is true. A bound that needs no approximation guarantees it:') }}</p>
          <MathFormula display tex="\sum_q \Big(\sum_i \sqrt{p_i\, q_i}\Big)^{n} \le 0.05" />
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('Each particle is prepared in the same state, at one instant, and measured at once, with no time for the state to evolve. The measurements are perfect: each gives an exact value, so all of the spread comes from the state, none from the instrument. Only one dimension is modelled. Results are drawn from the Born-rule densities, inside the ranges shown, by a seeded pseudo-random generator; they are simulated, not measured.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, measure a quantity that has only two possible results: the spin of an atom.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.experiment-grid { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(230px, .75fr); gap: 16px; align-items: start; }
.state-text { margin: 0 0 6px; font-weight: 600; }
.plot-title { display: block; margin-top: 14px; }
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
.model-area { fill: var(--warn-soft); stroke: none; opacity: .7; }
.check { display: flex; gap: 8px; align-items: center; font-size: .86rem; }
.run-buttons { display: grid; gap: 8px; }
.seed { font-variant-numeric: tabular-nums; }
.small { font-size: .85rem; margin: 0; }
.nav-links { display: inline-flex; flex-wrap: wrap; gap: 16px; }
@media (max-width: 760px) {
  .experiment-grid { grid-template-columns: 1fr; }
  /* The plots are 600 units wide, so on a phone their text needs larger units to stay readable. */
  .lab-plot .tick, .lab-plot .axis-title { font-size: 19px; }
}
</style>
