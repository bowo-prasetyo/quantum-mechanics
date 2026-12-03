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
import { fixed, formatNumber, significant, texNumber } from '@/i18n/formatters'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import { translate } from '@/i18n/messages'
import { atLeast, isLevel } from '@/levels'
import { IMPLEMENTED_EXPERIMENTS } from '@/modules'
import { linePath, linearScale, ticks } from '@/experiments/plot'
import { localizeOscillatorText } from './copy'
import { MEANING } from './meaning'
import {
  COHERENT_DISPLACEMENT, DEFAULT_STIFFNESS, LEVELS, STIFFNESS, beyondTurningPoints, density, lengthScale, levelEnergy, meanEnergy, meanPosition, period, potential,
  quantum, readStateChoice, turningPoint, type OscillatorChoice, type OscillatorView,
} from './model'
import { PREDICTIONS } from './predictions'

/** One electron held by a spring-like force: exact energies, stationary states and the swing of a coherent state. */
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeOscillatorText(value, locale.value)
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((e) => e.id === 'harmonic-oscillator')!

const stiffness = ref(snapToRange(route.query.k, STIFFNESS, DEFAULT_STIFFNESS))
const state = ref<OscillatorChoice>(readStateChoice(route.query.state) ?? 0)
if (isLevel(route.query.level)) level.value = route.query.level
useQuerySync({
  sources: [stiffness, state, level],
  write: () => ({ level: level.value, k: queryNumber(stiffness.value), state: String(state.value) }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    stiffness.value = snapToRange(query.k, STIFFNESS, stiffness.value)
    state.value = readStateChoice(query.state) ?? state.value
  },
})

const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// Every setup the learner looks at is a view; time played is added to the current one.
const time = ref(0)
const views = shallowRef<OscillatorView[]>([])
watch([stiffness, state, advanced], () => {
  time.value = 0
  views.value = [...views.value, { stiffness: stiffness.value, state: state.value, played: 0, advanced: advanced.value }]
}, { immediate: true })

const playing = ref(false)
let frame = 0
let last = 0
/** One classical period plays in four seconds. */
const SECONDS_PER_PERIOD = 4
function tick(now: number): void {
  const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0
  last = now
  const step = (elapsed / SECONDS_PER_PERIOD) * period(stiffness.value)
  time.value += step
  const current = views.value[views.value.length - 1]!
  views.value = [...views.value.slice(0, -1), { ...current, played: current.played + step }]
  frame = requestAnimationFrame(tick)
}
function togglePlay(): void {
  playing.value = !playing.value
  if (playing.value) {
    last = 0
    frame = requestAnimationFrame(tick)
  } else cancelAnimationFrame(frame)
}
function resetTime(): void {
  time.value = 0
}
onBeforeUnmount(() => cancelAnimationFrame(frame))

const predictions = computed(() => localizePredictions('harmonic-oscillator', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.evidence(views.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(views.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))

const step = computed(() => quantum(stiffness.value))
const energies = computed(() => LEVELS.map((n) => levelEnergy(n, stiffness.value)))
const single = computed(() => typeof state.value === 'number')
const n = computed(() => (typeof state.value === 'number' ? state.value : 0))
const energy = computed(() => meanEnergy(state.value, stiffness.value))
const mean = computed(() => meanPosition(state.value, stiffness.value, time.value))
const cycle = computed(() => period(stiffness.value))
const x0 = computed(() => lengthScale(stiffness.value))

// The well: the potential, the levels between their turning points, and the state’s density drawn on its energy.
const W = 600
const X_RANGE = 4
const xs = ticks(-X_RANGE, X_RANGE, 321)
const wellX = linearScale([-X_RANGE, X_RANGE], [52, W - 12])
const eMax = computed(() => 6.6 * step.value)
const wellY = computed(() => linearScale([0, eMax.value], [236, 12]))
const potentialPath = computed(() => linePath(xs.map((x) => [x, potential(stiffness.value, x) <= eMax.value ? potential(stiffness.value, x) : Number.NaN] as const), wellX, wellY.value))
const rungs = computed(() => LEVELS.map((level) => ({ level, energy: energies.value[level]!, edge: turningPoint(level, stiffness.value) })))
const highlighted = (level: number) => (state.value === 'mix' ? level <= 1 : state.value === level)
// The ground state’s peak is drawn 0.9 of a step tall; every density uses the same scale.
const densityScale = computed(() => (0.9 * step.value * Math.sqrt(Math.PI) * x0.value))
const densityPoints = computed(() => xs.map((x) => [x, energy.value + densityScale.value * density(state.value, stiffness.value, x, time.value)] as const))
// The outline is drawn only where the density is visible, so its baseline does not cover the levels’ labels.
const densityPath = computed(() => linePath(densityPoints.value.map(([x, e]) => [x, e - energy.value > 0.002 * step.value ? e : Number.NaN] as const), wellX, wellY.value))
const densityArea = computed(() => {
  const top = linePath(densityPoints.value, wellX, wellY.value)
  const y0 = wellY.value(energy.value).toFixed(1)
  return `${top}L${wellX(X_RANGE).toFixed(1)} ${y0}L${wellX(-X_RANGE).toFixed(1)} ${y0}Z`
})
const xTicks = ticks(-X_RANGE, X_RANGE, 5)
const eTicks = computed(() => ticks(0, 6 * step.value, 4))

// ⟨x⟩ over time on an axis covering at least two periods, ending at a round number so its ticks do not give away the period.
const niceCeil = (value: number) => {
  const power = 10 ** Math.floor(Math.log10(value))
  return ([1, 2, 5, 10].find((m) => m * power >= value) ?? 10) * power
}
const traceEnd = computed(() => niceCeil(Math.max(2 * cycle.value, time.value)))
const traceX = computed(() => linearScale([0, traceEnd.value], [52, W - 12]))
const amplitude = computed(() => COHERENT_DISPLACEMENT * x0.value)
const traceY = computed(() => linearScale([-1.2 * amplitude.value, 1.2 * amplitude.value], [136, 12]))
const tracePath = computed(() => linePath(ticks(0, time.value, 241).map((t) => [t, meanPosition(state.value, stiffness.value, t)] as const), traceX.value, traceY.value))
const timeTicks = computed(() => ticks(0, traceEnd.value, 5))

const stateLabel = computed(() => {
  if (state.value === 'mix') return tx('the equal superposition of n = 0 and n = 1')
  if (state.value === 'coherent') return tx('a coherent state')
  return txf('the state n = {n}', { n: formatNumber(n.value) })
})
const wellLabel = computed(() => txf('The well V = ½kx² with k = {k} eV/nm², its energy levels n = 0 to 5 spaced by {step} eV, and the probability density of {state} at t = {time} fs, drawn at its energy', {
  k: fixed(stiffness.value, 2), step: significant(step.value, 3), state: stateLabel.value, time: fixed(time.value, 2),
}))
const traceLabel = computed(() => txf('Mean position ⟨x⟩ from 0 to {time} fs', { time: fixed(time.value, 2) }))
const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
</script>

<template>
  <article class="lesson container">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Hold an electron with a force that grows with distance, like a spring. Predict which energies it can have, what its lowest energy is and how a displaced state moves, then change the spring and watch.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('The energies of a spring-like well form an evenly spaced ladder that starts above the bottom.')"
      :prompt="tx('A mass on a spring can sit still at the bottom. Can an electron in a well like this?')"
      :action="tx('Lock in a prediction, choose a state, change the stiffness, and play time.')"
      :reflect="tx('Why does a state of one energy stand still, while a mixture of energies swings like a mass on a spring?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. The model here is exact, so each explanation unlocks as soon as you have looked at the setup that tests it.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="exact" />
      <div class="lab-grid">
        <div class="card results">
          <strong>{{ tx('The well, its energy levels and the state') }}</strong>
          <svg class="lab-plot well" :viewBox="`0 0 ${W} 280`" role="img" :aria-label="wellLabel">
            <line class="axis" :x1="wellX(-X_RANGE)" :y1="wellY(0)" :x2="wellX(X_RANGE)" :y2="wellY(0)" />
            <line class="axis" :x1="wellX(-X_RANGE)" y1="12" :x2="wellX(-X_RANGE)" :y2="wellY(0)" />
            <path class="curve-dashed" :d="potentialPath" />
            <line v-for="rung in rungs" :key="rung.level" :class="highlighted(rung.level) ? 'rung rung-on' : 'rung'" :x1="wellX(-rung.edge)" :y1="wellY(rung.energy)" :x2="wellX(rung.edge)" :y2="wellY(rung.energy)" />
            <text v-for="rung in rungs" :key="`label-${rung.level}`" class="tick" :x="wellX(rung.edge) + 6" :y="wellY(rung.energy) + 4">n = {{ formatNumber(rung.level) }}</text>
            <line v-if="!single" class="grid-line" :x1="wellX(-X_RANGE)" :y1="wellY(energy)" :x2="wellX(X_RANGE)" :y2="wellY(energy)" />
            <path class="density" :d="densityArea" />
            <path class="curve" :d="densityPath" />
            <template v-if="intermediate && single">
              <line class="turning" :x1="wellX(-turningPoint(n, stiffness))" y1="12" :x2="wellX(-turningPoint(n, stiffness))" :y2="wellY(0)" />
              <line class="turning" :x1="wellX(turningPoint(n, stiffness))" y1="12" :x2="wellX(turningPoint(n, stiffness))" :y2="wellY(0)" />
            </template>
            <text v-for="t in xTicks" :key="t" class="tick" :x="wellX(t)" y="256" text-anchor="middle">{{ formatNumber(t) }}</text>
            <text v-for="t in eTicks" :key="t" class="tick" x="46" :y="wellY(t) + 4" text-anchor="end">{{ fixed(t, 2) }}</text>
            <text class="axis-title" :x="wellX(0)" y="274" text-anchor="middle">{{ tx('Position x, in nm; energy, in eV') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="dashed"></i>{{ tx('Potential ½kx²') }}</span>
            <span><i></i>{{ tx('Probability density, drawn at the state’s energy') }}</span>
            <span v-if="intermediate && single"><i class="alt"></i>{{ tx('Classical turning points') }}</span>
          </p>
          <strong>{{ tx('Mean position ⟨x⟩ over time') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 176`" role="img" :aria-label="traceLabel">
            <line class="axis" :x1="traceX(0)" :y1="traceY(-1.2 * amplitude)" :x2="traceX(traceEnd)" :y2="traceY(-1.2 * amplitude)" />
            <line class="grid-line" :x1="traceX(0)" :y1="traceY(0)" :x2="traceX(traceEnd)" :y2="traceY(0)" />
            <path class="curve" :d="tracePath" />
            <text v-for="t in timeTicks" :key="t" class="tick" :x="traceX(t)" y="154" text-anchor="middle">{{ significant(t, 3) }}</text>
            <text class="tick" x="46" :y="traceY(amplitude) + 4" text-anchor="end">{{ fixed(amplitude, 2) }}</text>
            <text class="tick" x="46" :y="traceY(0) + 4" text-anchor="end">{{ fixed(0, 2) }}</text>
            <text class="tick" x="46" :y="traceY(-amplitude) + 4" text-anchor="end">{{ fixed(-amplitude, 2) }}</text>
            <text class="axis-title" :x="traceX(traceEnd / 2)" y="172" text-anchor="middle">{{ tx('Time, in fs') }}</text>
          </svg>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Step between levels, ħω') }}</span><strong>{{ significant(step, 3) }} eV</strong></div>
            <div><span>{{ tx('Lowest energy E₀') }}</span><strong>{{ significant(energies[0]!, 3) }} eV</strong></div>
            <div v-if="single"><span>{{ tx('Energy of this state') }}</span><strong>{{ significant(energies[n]!, 3) }} eV</strong></div>
            <div v-else><span>{{ tx('Mean energy of this state') }}</span><strong>{{ significant(energy, 3) }} eV</strong></div>
            <div><span>{{ tx('Time t') }}</span><strong>{{ fixed(time, 2) }} fs</strong></div>
            <div><span>{{ tx('Mean position ⟨x⟩') }}</span><strong>{{ fixed(mean, 3) }} nm</strong></div>
            <div v-if="intermediate && single"><span>{{ tx('Classical turning points') }}</span><strong>±{{ fixed(turningPoint(n, stiffness), 3) }} nm</strong></div>
            <div v-if="advanced && single" class="wide"><span>{{ tx('Probability beyond the classical turning points') }}</span><strong>{{ fixed(beyondTurningPoints(n), 3) }}</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <label class="control-label" :for="`${id}-k`"><span>{{ tx('Spring stiffness k') }}</span><strong>{{ fixed(stiffness, 2) }} eV/nm²</strong></label>
          <input :id="`${id}-k`" v-model.number="stiffness" type="range" v-bind="STIFFNESS" />
          <strong :id="`${id}-state`">{{ tx('State') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-state`">
            <button v-for="choice in LEVELS" :key="choice" type="button" class="btn btn-small" :aria-pressed="state === choice" @click="state = choice">n = {{ formatNumber(choice) }}</button>
            <button type="button" class="btn btn-small" :aria-pressed="state === 'mix'" @click="state = 'mix'">{{ tx('Superposition of n = 0 and n = 1') }}</button>
            <button type="button" class="btn btn-small" :aria-pressed="state === 'coherent'" @click="state = 'coherent'">{{ tx('Coherent state') }}</button>
          </div>
          <p v-if="state === 'coherent'" class="small muted">{{ txf('The ground state’s Gaussian, moved {shift} nm to the right and released at t = 0.', { shift: fixed(amplitude, 2) }) }}</p>
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="togglePlay">{{ playing ? tx('Pause time') : tx('Play time') }}</button>
            <button class="btn" type="button" @click="resetTime">{{ tx('Set the time back to zero') }}</button>
          </div>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('An evenly spaced ladder') }}</h3>
        <p>{{ tx('A mass on a spring oscillates at ω = √(k/m). In quantum mechanics the same ω sets the step between levels, and the ladder starts half a step above the bottom:') }}</p>
        <MathFormula display :tex="`E_n = \\left(n + \\tfrac12\\right)\\hbar\\omega, \\qquad \\hbar\\omega = \\hbar\\sqrt{k/m} = ${texNumber(step, 3)}\\ \\mathrm{eV}, \\qquad E_0 = ${texNumber(energies[0]!, 3)}\\ \\mathrm{eV}`" />
        <p>{{ tx('Four times the stiffness doubles ω, so it doubles every level.') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('Why the lowest energy is not zero') }}</h3>
          <p>{{ tx('A state with position spread σ_x has momentum spread at least ħ/(2σ_x). Its energy is at least the sum of the two terms below, which is smallest, ½ħω, when σ_x² = ħ/(2mω): the ground state reaches that minimum.') }}</p>
          <MathFormula display tex="\langle E\rangle = \frac{\langle p^2\rangle}{2m} + \frac{k\langle x^2\rangle}{2} \;\ge\; \frac{\hbar^2}{8m\sigma_x^2} + \frac{m\omega^2\sigma_x^2}{2} \;\ge\; \frac{\hbar\omega}{2}" />
          <p>{{ tx('The states are Hermite functions of x/x₀, with x₀ = √(ħ/mω); state n has n nodes, and the ground state is a Gaussian:') }}</p>
          <MathFormula display :tex="`\\psi_n(x) = \\frac{1}{\\sqrt{2^n n!\\sqrt{\\pi}\\,x_0}}\\,H_n\\!\\left(\\frac{x}{x_0}\\right)e^{-x^2/2x_0^2}, \\qquad x_0 = ${texNumber(x0, 3)}\\ \\mathrm{nm}`" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('The coherent state and the classical swing') }}</h3>
          <p>{{ tx('Because the force is proportional to x, the mean position obeys the classical equation exactly. The coherent state is a sum of every level; their phases differ by whole multiples of ωt, so they realign every period and the packet keeps its shape:') }}</p>
          <MathFormula display tex="\frac{d^2\langle x\rangle}{dt^2} = -\omega^2\langle x\rangle, \qquad \Psi = \sum_n e^{-|\alpha|^2/2}\frac{\alpha^n}{\sqrt{n!}}\,\psi_n\,e^{-i(n+\frac12)\omega t}, \qquad \langle x\rangle = A\cos\omega t" />
          <p>{{ tx('In the ground state, the probability beyond the classical turning points x = ±x₀ is:') }}</p>
          <MathFormula display tex="P(|x| > x_0) = \operatorname{erfc}(1) \approx 0.157" />
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('One electron in one dimension, held by a force exactly proportional to its distance from the centre, with no other forces and no spin, and slow enough that relativity does not matter. Real bonds are springs only for small stretches. Every curve and number is calculated exactly from this model; nothing is sampled or measured.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, measure position and momentum on many identically prepared particles, and see how their spreads are related.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.rung { stroke: var(--border-strong); stroke-width: 2; }
.rung-on { stroke: var(--accent); stroke-width: 4; }
.density { fill: var(--accent-soft); stroke: none; opacity: .8; }
.turning { stroke: var(--warn); stroke-width: 1.5; stroke-dasharray: 4 3; }
.small { font-size: .85rem; margin: 0; }
.nav-links { display: inline-flex; flex-wrap: wrap; gap: 16px; }
@media (max-width: 760px) {
  /* The plots are 600 units wide, so on a phone their text needs larger units to stay readable. */
  .lab-plot .tick, .lab-plot .axis-title { font-size: 18px; }
}
</style>
