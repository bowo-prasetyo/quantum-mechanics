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
import { areaPath, linePath, linearScale, ticks } from '@/experiments/plot'
import { localizeWavePacketText } from './copy'
import { MEANING } from './meaning'
import {
  DEFAULTS, DURATION, ENERGY, GRID, TIME_STEP, WIDTH, edgeProbability, exactWidth, groupSpeed, norm, runOf, startEvolution,
  type PacketEvolution, type PacketRun,
} from './model'
import { PREDICTIONS } from './predictions'

/** A free electron’s wave packet, evolved by the Crank–Nicolson solver and compared with the exact solution. */
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeWavePacketText(value, locale.value)
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((e) => e.id === 'wave-packet')!

const energy = ref(snapToRange(route.query.energy, ENERGY, DEFAULTS.energy))
const width = ref(snapToRange(route.query.width, WIDTH, DEFAULTS.width))
if (isLevel(route.query.level)) level.value = route.query.level
useQuerySync({
  sources: [energy, width, level],
  write: () => ({ level: level.value, energy: queryNumber(energy.value), width: queryNumber(width.value) }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    energy.value = snapToRange(query.energy, ENERGY, energy.value)
    width.value = snapToRange(query.width, WIDTH, width.value)
  },
})

// The evolution is mutated in place for speed; `version` tells the page to redraw.
let evolution: PacketEvolution = startEvolution(energy.value, width.value)
const version = ref(0)
const playing = ref(false)
const runs = shallowRef<PacketRun[]>([])
let frame = 0
/** Time steps per animation frame: a full 15 fs run takes about 75 frames. */
const STEPS_PER_FRAME = 40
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
  evolution = startEvolution(energy.value, width.value)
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
watch([energy, width], reset)
onBeforeUnmount(() => cancelAnimationFrame(frame))

const predictions = computed(() => localizePredictions('wave-packet', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.evidence(runs.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(runs.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// What the page shows now.
const snapshot = computed(() => {
  void version.value
  const samples = evolution.samples
  const latest = samples[samples.length - 1]!
  return {
    time: evolution.steps * TIME_STEP,
    started: evolution.steps > 0,
    finished: evolution.finished,
    stoppedAtEdge: evolution.stoppedAtEdge,
    samples: [...samples],
    start: samples[0]!,
    latest,
    norm: norm(evolution.psi),
    edges: edgeProbability(evolution.psi),
  }
})
const time = computed(() => snapshot.value.time)
const spread = computed(() => snapshot.value.latest.spread)
const centre = computed(() => snapshot.value.latest.mean)
const speed = computed(() => (snapshot.value.latest.time > 0 ? (snapshot.value.latest.mean - snapshot.value.start.mean) / snapshot.value.latest.time : null))

// The density plot: x from −5 to 35 nm, every fifth grid point.
const W = 600
const VIEW = { from: -5, to: 35 }
const plotX = linearScale([VIEW.from, VIEW.to], [52, W - 12])
const indices = (() => {
  const dx = GRID.x[1]! - GRID.x[0]!
  const first = Math.round((VIEW.from - GRID.x[0]!) / dx)
  const last = Math.round((VIEW.to - GRID.x[0]!) / dx)
  const out: number[] = []
  for (let k = first; k <= last; k += 5) out.push(k)
  return out
})()
const peak = computed(() => 1.05 / (Math.sqrt(2 * Math.PI) * width.value))
const densityY = computed(() => linearScale([0, peak.value], [196, 12]))
const realY = computed(() => linearScale([-Math.sqrt(peak.value), Math.sqrt(peak.value)], [196, 12]))
const curves = computed(() => {
  void version.value
  const { re, im } = evolution.psi
  const density = indices.map((k) => [GRID.x[k]!, re[k]! * re[k]! + im[k]! * im[k]!] as const)
  const real = indices.map((k) => [GRID.x[k]!, re[k]!] as const)
  return { density: areaPath(density, plotX, densityY.value), real: linePath(real, plotX, realY.value) }
})
const initialDensity = computed(() => {
  const s = width.value
  return linePath(indices.map((k) => [GRID.x[k]!, Math.exp(-(GRID.x[k]! ** 2) / (2 * s * s)) / (Math.sqrt(2 * Math.PI) * s)] as const), plotX, densityY.value)
})
const xTicks = ticks(VIEW.from, VIEW.to, 5)

// The width over time, with the exact width up to the same time.
const traceX = linearScale([0, DURATION], [52, W - 12])
const traceTop = computed(() => exactWidth(width.value, DURATION) * 1.1)
const traceY = computed(() => linearScale([0, traceTop.value], [136, 12]))
const tracePath = computed(() => linePath(snapshot.value.samples.map((s) => [s.time, s.spread] as const), traceX, traceY.value))
const exactPath = computed(() => linePath(ticks(0, time.value, 61).map((t) => [t, exactWidth(width.value, t)] as const), traceX, traceY.value))
const timeTicks = ticks(0, DURATION, 4)
const widthTicks = computed(() => ticks(0, traceTop.value / 1.1, 3))

const densityLabel = computed(() =>
  txf('Probability density of the packet from {from} nm to {to} nm at t = {time} fs; its width is {width} nm', {
    from: formatNumber(VIEW.from), to: formatNumber(VIEW.to), time: fixed(time.value, 1), width: fixed(spread.value, 2),
  }),
)
const traceLabel = computed(() => txf('Width of the packet from 0 to {time} fs: from {start} nm to {now} nm', { time: fixed(time.value, 1), start: fixed(width.value, 2), now: fixed(spread.value, 2) }))
const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
</script>

<template>
  <article class="lesson container">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Release a free electron whose position is known to within a nanometre, and follow its wave function. Predict what happens to the packet as it moves, then run the solver and compare it with the exact solution.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('The wave function tells where the electron is likely to be found; how that region changes in time is the question.')"
      :prompt="tx('A ball thrown in empty space keeps its size. Is there any reason an electron’s wave packet should not?')"
      :action="tx('Lock in a prediction, choose the energy and the starting width, and release the packet.')"
      :reflect="tx('Why does squeezing the packet at the start make it spread faster?')"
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
          <strong>{{ tx('The wave packet') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 236`" role="img" :aria-label="densityLabel">
            <line class="axis" :x1="plotX(VIEW.from)" :y1="densityY(0)" :x2="plotX(VIEW.to)" :y2="densityY(0)" />
            <path class="area" :d="curves.density" />
            <path class="curve-alt real" :d="curves.real" />
            <path v-if="snapshot.started" class="curve-dashed" :d="initialDensity" />
            <text v-for="t in xTicks" :key="t" class="tick" :x="plotX(t)" y="214" text-anchor="middle">{{ formatNumber(t) }}</text>
            <text class="axis-title" :x="plotX(15)" y="232" text-anchor="middle">{{ tx('Position (nm)') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="box"></i>{{ tx('Probability density |Ψ|²') }}</span>
            <span><i class="alt"></i>{{ tx('Real part of Ψ') }}</span>
            <span v-if="snapshot.started"><i class="dashed"></i>{{ tx('Density at the start') }}</span>
          </p>
          <p v-if="snapshot.stoppedAtEdge" class="lab-note" role="status">{{ tx('The run stopped early: part of the packet reached the edge of the region computed, where the grid’s walls would reflect it.') }}</p>
          <strong>{{ tx('Width of the packet over time') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 176`" role="img" :aria-label="traceLabel">
            <line class="axis" :x1="traceX(0)" :y1="traceY(0)" :x2="traceX(DURATION)" :y2="traceY(0)" />
            <line class="axis" :x1="traceX(0)" y1="12" :x2="traceX(0)" :y2="traceY(0)" />
            <path class="curve" :d="tracePath" />
            <path v-if="snapshot.started" class="curve-dashed" :d="exactPath" />
            <text v-for="t in timeTicks" :key="t" class="tick" :x="traceX(t)" y="154" text-anchor="middle">{{ formatNumber(t) }}</text>
            <text v-for="t in widthTicks" :key="t" class="tick" x="46" :y="traceY(t) + 4" text-anchor="end">{{ fixed(t, 1) }}</text>
            <text class="axis-title" :x="traceX(DURATION / 2)" y="172" text-anchor="middle">{{ tx('Time (fs)') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i></i>{{ tx('Width from the solver (nm)') }}</span>
            <span><i class="dashed"></i>{{ tx('Exact width (nm)') }}</span>
          </p>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Time t') }}</span><strong>{{ fixed(time, 1) }} fs</strong></div>
            <div><span>{{ tx('Width σ now') }}</span><strong>{{ fixed(spread, 3) }} nm</strong></div>
            <div><span>{{ tx('Width now ÷ starting width') }}</span><strong>{{ fixed(spread / width, 2) }}</strong></div>
            <div><span>{{ tx('Centre ⟨x⟩') }}</span><strong>{{ fixed(centre, 2) }} nm</strong></div>
            <div><span>{{ tx('Speed of the centre') }}</span><strong>{{ speed === null ? '—' : `${fixed(speed, 3)} nm/fs` }}</strong></div>
            <div v-if="intermediate"><span>{{ tx('Exact width σ(t)') }}</span><strong>{{ fixed(exactWidth(width, time), 3) }} nm</strong></div>
            <div v-if="intermediate"><span>{{ tx('Classical speed p₀/m') }}</span><strong>{{ fixed(groupSpeed(energy), 3) }} nm/fs</strong></div>
            <div v-if="advanced"><span>{{ tx('Total probability on the grid') }}</span><strong>{{ fixed(snapshot.norm, 10) }}</strong></div>
            <div v-if="advanced"><span>{{ tx('Probability near the grid’s edges') }}</span><strong>{{ snapshot.edges < 1e-12 ? '< 10⁻¹²' : formatNumber(snapshot.edges, { notation: 'scientific', maximumSignificantDigits: 2 }) }}</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <label class="control-label" :for="`${id}-energy`"><span>{{ tx('Kinetic energy') }}</span><strong>{{ fixed(energy, 1) }} eV</strong></label>
          <input :id="`${id}-energy`" v-model.number="energy" type="range" v-bind="ENERGY" />
          <label class="control-label" :for="`${id}-width`"><span>{{ tx('Starting width σ₀') }}</span><strong>{{ fixed(width, 1) }} nm</strong></label>
          <input :id="`${id}-width`" v-model.number="width" type="range" v-bind="WIDTH" />
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="release">{{ tx('Release the packet') }}</button>
            <button class="btn" type="button" :disabled="!snapshot.started || snapshot.finished" @click="togglePause">{{ playing ? tx('Pause') : tx('Resume') }}</button>
            <button class="btn" type="button" @click="reset">{{ tx('Back to the start') }}</button>
          </div>
          <p class="small muted">{{ tx('Each run lasts 15 fs. Changing a slider starts a new packet.') }}</p>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('How fast a packet spreads') }}</h3>
        <p>{{ tx('A free Gaussian packet keeps its shape but grows. The narrower it starts, the larger the second term, and the faster it grows:') }}</p>
        <MathFormula display :tex="`\\sigma(t) = \\sigma_0\\sqrt{1 + \\left(\\frac{\\hbar t}{2m\\sigma_0^2}\\right)^2}, \\qquad \\sigma(${texNumber(DURATION, 2)}\\,\\text{fs}) = ${texNumber(exactWidth(width, DURATION), 3)}\\,\\text{nm} \\quad (\\sigma_0 = ${texNumber(width, 2)}\\,\\text{nm})`" />
        <template v-if="intermediate">
          <h3>{{ tx('The packet and its speeds') }}</h3>
          <p>{{ tx('The packet is a Gaussian envelope times a wave of wave number k₀. Its centre moves at the group velocity, twice the phase velocity of its crests:') }}</p>
          <MathFormula display :tex="`\\psi(x,0) = (2\\pi\\sigma_0^2)^{-1/4}\\, e^{-x^2/4\\sigma_0^2}\\, e^{ik_0x}, \\qquad v_g = \\frac{\\hbar k_0}{m} = ${texNumber(groupSpeed(energy), 3)}\\,\\text{nm/fs}, \\qquad v_p = \\frac{\\hbar k_0}{2m}`" />
          <p>{{ tx('Its spread of momentum is fixed at the start, and it sets the spreading: the narrower the packet, the wider its momentum spread.') }}</p>
          <MathFormula display tex="\sigma_p = \frac{\hbar}{2\sigma_0}, \qquad \sigma_x\,\sigma_p \ge \frac{\hbar}{2}" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('The solver') }}</h3>
          <p>{{ tx('The page solves the time-dependent Schrödinger equation with the Crank–Nicolson scheme, which is unitary (it conserves probability) and accurate to second order in the grid spacing and the time step:') }}</p>
          <MathFormula display :tex="`i\\hbar\\frac{\\partial\\Psi}{\\partial t} = -\\frac{\\hbar^2}{2m}\\frac{\\partial^2\\Psi}{\\partial x^2}, \\qquad \\left(1 + \\tfrac{i\\Delta t}{2\\hbar}H\\right)\\Psi^{n+1} = \\left(1 - \\tfrac{i\\Delta t}{2\\hbar}H\\right)\\Psi^{n}, \\quad \\Delta x = ${texNumber(GRID.x[1]! - GRID.x[0]!, 2)}\\,\\text{nm}, \\ \\Delta t = ${texNumber(TIME_STEP, 2)}\\,\\text{fs}`" />
          <p>{{ tx('At the highest energy on the slider, k₀ is about 11.5 per nanometre: the grid then has over 30 points per wavelength, enough to keep the solver’s width and speed within 1 % of the exact ones.') }}</p>
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('One free electron in one dimension, with no forces, no spin and no relativity. The curves are a numerical solution on a grid from −10 nm to 40 nm with hard walls at its ends; a run stops if the packet comes within 2 nm of them. The exact width is shown beside the solver’s so the two can be compared.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, hold the electron between two walls, and see which energies it can have.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.real { stroke-width: 1.2; opacity: .8; }
</style>
