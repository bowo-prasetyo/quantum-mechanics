<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue'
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
import { areaPath, linearScale, ticks } from '@/experiments/plot'
import { localizeTunnellingText } from './copy'
import { MEANING } from './meaning'
import {
  BARRIER_WIDTH, C, DEFAULTS, DX, ENERGY, GRID, HEIGHT, PACKET_SPREAD, TIME_STEP, exactPacketTransmission, planeWaveTransmission, runOf, startEvolution,
  type BarrierEvolution, type BarrierRun,
} from './model'
import { PREDICTIONS } from './predictions'

/** An electron’s wave packet meets a rectangular barrier: the Crank–Nicolson solver against the exact transmission. */
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeTunnellingText(value, locale.value)
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((e) => e.id === 'tunnelling')!

const energy = ref(snapToRange(route.query.energy, ENERGY, DEFAULTS.energy))
const height = ref(snapToRange(route.query.height, HEIGHT, DEFAULTS.height))
const barrierWidth = ref(snapToRange(route.query.width, BARRIER_WIDTH, DEFAULTS.width))
if (isLevel(route.query.level)) level.value = route.query.level
useQuerySync({
  sources: [energy, height, barrierWidth, level],
  write: () => ({ level: level.value, energy: queryNumber(energy.value), height: queryNumber(height.value), width: queryNumber(barrierWidth.value) }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    energy.value = snapToRange(query.energy, ENERGY, energy.value)
    height.value = snapToRange(query.height, HEIGHT, height.value)
    barrierWidth.value = snapToRange(query.width, BARRIER_WIDTH, barrierWidth.value)
  },
})

// The evolution is mutated in place for speed; `version` tells the page to redraw.
let evolution: BarrierEvolution = startEvolution(energy.value, height.value, barrierWidth.value)
const version = ref(0)
const playing = ref(false)
const runs = shallowRef<BarrierRun[]>([])
let frame = 0
/** Time steps per animation frame: the slowest run, at 0.5 eV, takes about 140 frames. */
const STEPS_PER_FRAME = 60
function tick(): void {
  const going = evolution.advance(STEPS_PER_FRAME)
  version.value += 1
  if (going) frame = requestAnimationFrame(tick)
  else {
    playing.value = false
    runs.value = [...runs.value, runOf(evolution)]
  }
}
function reset(): void {
  cancelAnimationFrame(frame)
  playing.value = false
  evolution = startEvolution(energy.value, height.value, barrierWidth.value)
  version.value += 1
}
function release(): void {
  if (evolution.steps > 0) reset()
  playing.value = true
  frame = requestAnimationFrame(tick)
}
function togglePause(): void {
  if (playing.value) {
    cancelAnimationFrame(frame)
    playing.value = false
  } else if (!evolution.finished) {
    playing.value = true
    frame = requestAnimationFrame(tick)
  }
}
watch([energy, height, barrierWidth], reset)
onBeforeUnmount(() => cancelAnimationFrame(frame))

const predictions = computed(() => localizePredictions('tunnelling', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.evidence(runs.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(runs.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

const snapshot = computed(() => {
  void version.value
  return {
    time: evolution.steps * TIME_STEP,
    started: evolution.steps > 0,
    finished: evolution.finished,
    stoppedAtEdge: evolution.stoppedAtEdge,
    split: evolution.latest,
  }
})
const below = computed(() => energy.value < height.value)
const plane = computed(() => planeWaveTransmission(energy.value, height.value, barrierWidth.value))
const averaged = computed(() => exactPacketTransmission(energy.value, height.value, barrierWidth.value))
/** κ (below the barrier) or q (above it), 1/nm. */
const insideWaveNumber = computed(() => Math.sqrt(Math.abs(height.value - energy.value) / C))

/** A probability as a percentage, or in scientific notation when it is below 0.1 %. */
const TINY = '< 10⁻¹²'
function probability(p: number): string {
  if (p >= 0.001) return `${fixed(p * 100, 1)} %`
  if (p < 1e-12) return TINY
  let exponent = Math.floor(Math.log10(p))
  let mantissa = Math.round((p / 10 ** exponent) * 10) / 10
  if (mantissa >= 10) {
    mantissa /= 10
    exponent += 1
  }
  return `${fixed(mantissa, 1)} × 10${superscript(exponent)}`
}
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
function superscript(n: number): string {
  return (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map((d) => SUPERSCRIPTS[Number(d)]).join('')
}

// The density plot: x from −35 to 35 nm, every second grid point, with the barrier and the energy on their own scale.
const W = 600
const VIEW = { from: -35, to: 35 }
const plotX = linearScale([VIEW.from, VIEW.to], [52, W - 52])
const DENSITY_TOP = 0.6
const densityY = linearScale([0, DENSITY_TOP], [196, 12])
const ENERGY_TOP = 4.5
const energyY = linearScale([0, ENERGY_TOP], [196, 12])
const energyTicks = ticks(0, 4, 5)
const indices = (() => {
  const first = Math.round((VIEW.from - GRID.x[0]!) / DX)
  const last = Math.round((VIEW.to - GRID.x[0]!) / DX)
  const out: number[] = []
  for (let k = first; k <= last; k += 2) out.push(k)
  return out
})()
const densityPath = computed(() => {
  void version.value
  const { re, im } = evolution.psi
  return areaPath(indices.map((k) => [GRID.x[k]!, Math.min(DENSITY_TOP, re[k]! * re[k]! + im[k]! * im[k]!)] as const), plotX, densityY)
})
// The barrier is drawn at least 3 units wide so a 0.1 nm barrier stays visible.
const barrierRect = computed(() => {
  const left = plotX(0)
  const w = Math.max(3, plotX(barrierWidth.value) - left)
  return { x: left, y: energyY(height.value), width: w, height: energyY(0) - energyY(height.value) }
})
const xTicks = ticks(-30, 30, 7)

const densityLabel = computed(() =>
  txf('Probability density at t = {time} fs, with a barrier {height} eV high and {width} nm wide and a packet of energy {energy} eV: {before} before the barrier, {beyond} beyond it', {
    time: fixed(snapshot.value.time, 1),
    height: fixed(height.value, 1),
    width: fixed(barrierWidth.value, 1),
    energy: fixed(energy.value, 2),
    before: probability(snapshot.value.split.before),
    beyond: probability(snapshot.value.split.beyond),
  }),
)
const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
</script>

<template>
  <article class="lesson container">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Send an electron’s wave packet at a barrier and see how much of it is found beyond. Predict what happens when the electron has less energy than the barrier, and when it has more, then run the solver and compare it with the exact result.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('A classical particle with less energy than a barrier always bounces back. The question is whether a quantum one must.')"
      :prompt="tx('A ball rolled at a hill too high for it rolls back. Is there any reason an electron should not?')"
      :action="tx('Lock in a prediction, set the electron’s energy and the barrier’s height and width, and release the packet.')"
      :reflect="tx('Why does a small change in the barrier’s width change the transmission so much?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. The solver is deterministic, so each explanation unlocks as soon as a complete run tests it.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="numerical" />
      <div class="lab-grid">
        <div class="card results">
          <strong>{{ tx('The wave packet and the barrier') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 236`" role="img" :aria-label="densityLabel">
            <line class="axis" :x1="plotX(VIEW.from)" :y1="densityY(0)" :x2="plotX(VIEW.to)" :y2="densityY(0)" />
            <rect class="barrier" :x="barrierRect.x" :y="barrierRect.y" :width="barrierRect.width" :height="barrierRect.height" />
            <path class="area" :d="densityPath" />
            <line class="marker" :x1="plotX(VIEW.from)" :y1="energyY(energy)" :x2="plotX(VIEW.to)" :y2="energyY(energy)" stroke-dasharray="5 4" />
            <line class="axis" :x1="plotX(VIEW.to)" y1="12" :x2="plotX(VIEW.to)" :y2="energyY(0)" />
            <text v-for="t in energyTicks" :key="t" class="tick" :x="plotX(VIEW.to) + 6" :y="energyY(t) + 4" text-anchor="start">{{ formatNumber(t) }}</text>
            <text v-for="t in xTicks" :key="t" class="tick" :x="plotX(t)" y="214" text-anchor="middle">{{ formatNumber(t) }}</text>
            <text class="axis-title" :x="plotX(0)" y="232" text-anchor="middle">{{ tx('Position (nm); the scale on the right is energy in eV') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="box"></i>{{ tx('Probability density |Ψ|²') }}</span>
            <span><i class="barrier-key"></i>{{ tx('Barrier: its height is the energy V₀') }}</span>
            <span><i class="dashed"></i>{{ tx('Energy E of the electron') }}</span>
          </p>
          <p v-if="snapshot.stoppedAtEdge" class="lab-note" role="status">{{ tx('The run stopped early: part of the packet reached the edge of the region computed, where the grid’s walls would reflect it.') }}</p>
          <p v-else-if="snapshot.finished" class="lab-note" role="status">{{ tx('The packet has left the barrier: the run is complete.') }}</p>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Time t') }}</span><strong>{{ fixed(snapshot.time, 1) }} fs</strong></div>
            <div><span>{{ tx('Probability before the barrier') }}</span><strong>{{ probability(snapshot.split.before) }}</strong></div>
            <div><span>{{ tx('Probability beyond the barrier') }}</span><strong>{{ probability(snapshot.split.beyond) }}</strong></div>
            <div><span>{{ tx('Energy compared with the barrier') }}</span><strong>{{ below ? tx('Below: classically forbidden') : tx('Above: classically allowed') }}</strong></div>
            <div v-if="intermediate"><span>{{ tx('Exact T for a wave of energy E') }}</span><strong>{{ probability(plane) }}</strong></div>
            <div v-if="advanced"><span>{{ tx('Exact T averaged over the packet’s energies') }}</span><strong>{{ probability(averaged) }}</strong></div>
            <div v-if="advanced"><span>{{ tx('Total probability on the grid') }}</span><strong>{{ fixed(snapshot.split.total, 10) }}</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <label class="control-label" :for="`${id}-energy`"><span>{{ tx('Kinetic energy E') }}</span><strong>{{ fixed(energy, 2) }} eV</strong></label>
          <input :id="`${id}-energy`" v-model.number="energy" type="range" v-bind="ENERGY" />
          <label class="control-label" :for="`${id}-height`"><span>{{ tx('Barrier height V₀') }}</span><strong>{{ fixed(height, 1) }} eV</strong></label>
          <input :id="`${id}-height`" v-model.number="height" type="range" v-bind="HEIGHT" />
          <label class="control-label" :for="`${id}-width`"><span>{{ tx('Barrier width a') }}</span><strong>{{ fixed(barrierWidth, 1) }} nm</strong></label>
          <input :id="`${id}-width`" v-model.number="barrierWidth" type="range" v-bind="BARRIER_WIDTH" />
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="release">{{ tx('Release the packet') }}</button>
            <button class="btn" type="button" :disabled="!snapshot.started || snapshot.finished" @click="togglePause">{{ playing ? tx('Pause') : tx('Resume') }}</button>
            <button class="btn" type="button" @click="reset">{{ tx('Back to the start') }}</button>
          </div>
          <p class="small muted">{{ tx('A run ends when the packet has left the barrier. Changing a slider starts a new packet.') }}</p>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Inside the barrier') }}</h3>
        <p>{{ tx('Below the barrier’s height the wave function does not oscillate inside it but decays, so the probability of getting through falls roughly exponentially with the width:') }}</p>
        <MathFormula display :tex="`\\psi \\propto e^{-\\kappa x}, \\qquad \\kappa = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}, \\qquad T \\approx 16\\,\\frac{E}{V_0}\\left(1 - \\frac{E}{V_0}\\right) e^{-2\\kappa a}`" />
        <p v-if="below">{{ txf('Here κ = {kappa} per nanometre, so each extra 0.1 nm of barrier divides the transmission by about {factor}.', { kappa: fixed(insideWaveNumber, 2), factor: fixed(Math.exp(0.2 * insideWaveNumber), 1) }) }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('The exact transmission') }}</h3>
          <p>{{ tx('Matching the wave function and its slope at both edges of the barrier gives the transmission of a wave of one energy exactly:') }}</p>
          <MathFormula display :tex="`T = \\left[1 + \\frac{V_0^2 \\sinh^2(\\kappa a)}{4E(V_0 - E)}\\right]^{-1} \\ (E < V_0), \\qquad T = \\left[1 + \\frac{V_0^2 \\sin^2(qa)}{4E(E - V_0)}\\right]^{-1} \\ (E > V_0), \\qquad q = \\frac{\\sqrt{2m(E - V_0)}}{\\hbar}`" />
          <p>{{ tx('Above the barrier, sin(qa) vanishes when qa is a whole multiple of π: the waves reflected at the two edges cancel, and everything passes.') }}</p>
        </template>
        <template v-if="advanced">
          <h3>{{ tx('A packet, not a single wave') }}</h3>
          <p>{{ tx('The packet is a superposition of waves with a spread of wave numbers, so the probability that it gets through is the exact T averaged over them. This average is what the solver is compared with:') }}</p>
          <MathFormula display :tex="`T_{\\text{packet}} = \\int_0^\\infty T(k)\\,|\\phi(k)|^2\\,dk, \\qquad |\\phi(k)|^2 \\propto e^{-2\\sigma^2(k - k_0)^2}, \\quad \\sigma = ${texNumber(PACKET_SPREAD, 2)}\\,\\text{nm}`" />
          <p>{{ txf('The solver uses Crank–Nicolson steps of {dt} fs on a grid with {dx} nm between points, which keeps it within 2 % of the average at every setting on the sliders. The difference is largest when the energy is close to the barrier’s height and the barrier is wide: there the transmission changes fastest with energy, and on a grid each wave carries slightly less energy than it would in continuous space.', { dt: fixed(TIME_STEP, 2), dx: fixed(DX, 2) }) }}</p>
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('One electron in one dimension, with no spin and no relativity, meeting a barrier with perfectly sharp edges. The packet starts 2 nm wide and 15 nm before the barrier. The curves are a numerical solution on a grid from −60 nm to 60 nm with hard walls at its ends; a run stops if the packet comes within 2 nm of them. The exact transmission is shown beside the solver’s so the two can be compared.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, hold the particle with a spring-like force instead of walls, and see which energies it can have.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.barrier { fill: var(--warn); opacity: .35; }
.lab-legend .barrier-key { display: inline-block; width: 12px; height: 12px; background: var(--warn); opacity: .5; border-radius: 2px; }
</style>
