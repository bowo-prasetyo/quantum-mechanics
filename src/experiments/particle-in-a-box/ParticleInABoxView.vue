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
import { areaPath, linePath, linearScale, ticks } from '@/experiments/plot'
import { localizeBoxText } from './copy'
import { MEANING } from './meaning'
import {
  DEFAULT_HEIGHT, DEFAULT_WIDTH, HEIGHT, LEVELS, STATE_CHOICES, WIDTH, amplitude, boundStateCount, cycleTime, density, finiteAmplitude, finiteCycleTime, finiteDensity, finiteLevelEnergy,
  finiteMeanPosition, isBound, levelEnergy, meanPosition, probabilityInWalls, readStateChoice, readWalls, wellStrength, type BoxStateChoice, type BoxView, type Walls,
} from './model'
import { PREDICTIONS } from './predictions'

/** One electron between two infinitely high walls: exact energies, wave functions and their evolution in time. */
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeBoxText(value, locale.value)
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((e) => e.id === 'particle-in-a-box')!

const width = ref(snapToRange(route.query.width, WIDTH, DEFAULT_WIDTH))
const state = ref<BoxStateChoice>(readStateChoice(route.query.state) ?? 1)
const walls = ref<Walls>(readWalls(route.query.walls) ?? 'infinite')
const height = ref(snapToRange(route.query.height, HEIGHT, DEFAULT_HEIGHT))
if (isLevel(route.query.level)) level.value = route.query.level
useQuerySync({
  sources: [width, state, walls, height, level],
  write: () => ({
    level: level.value, width: queryNumber(width.value), state: String(state.value), walls: walls.value,
    ...(walls.value === 'finite' ? { height: queryNumber(height.value) } : {}),
  }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    width.value = snapToRange(query.width, WIDTH, width.value)
    state.value = readStateChoice(query.state) ?? state.value
    walls.value = readWalls(query.walls) ?? walls.value
    height.value = snapToRange(query.height, HEIGHT, height.value)
  },
})
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))
const isFinite = computed(() => walls.value === 'finite')
const bound = computed(() => (isFinite.value ? boundStateCount(width.value, height.value) : Infinity))

// A finite well may hold fewer states than the one chosen: fall back to the highest it holds.
watch([width, walls, height, state], () => {
  if (isFinite.value && !isBound(state.value, width.value, height.value)) state.value = Math.min(bound.value, 5) as BoxStateChoice
}, { immediate: true })

// Every setup the learner looks at is a view; time played is added to the current one.
const time = ref(0)
const views = shallowRef<BoxView[]>([])
watch([width, state, walls, height, intermediate], () => {
  time.value = 0
  views.value = [...views.value, { width: width.value, state: state.value, played: 0, walls: walls.value, height: height.value, intermediate: intermediate.value }]
}, { immediate: true })

// The model for the walls chosen.
const energyOf = (n: number) => (isFinite.value ? finiteLevelEnergy(n, width.value, height.value)! : levelEnergy(n, width.value))
const amplitudeAt = (x: number, t: number) => (isFinite.value ? finiteAmplitude(state.value, width.value, height.value, x, t) : amplitude(state.value, width.value, x, t))
const densityAt = (x: number, t: number) => (isFinite.value ? finiteDensity(state.value, width.value, height.value, x, t) : density(state.value, width.value, x, t))
const meanAt = (t: number) => (isFinite.value ? finiteMeanPosition(state.value, width.value, height.value, t) : meanPosition(state.value, width.value, t))
const cycleOf = (choice: BoxStateChoice) => (isFinite.value ? finiteCycleTime(choice, width.value, height.value) : cycleTime(choice, width.value))

const playing = ref(false)
let frame = 0
let last = 0
/** One cycle of the current picture plays in four seconds. */
const SECONDS_PER_CYCLE = 4
function tick(now: number): void {
  const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0
  last = now
  const step = (elapsed / SECONDS_PER_CYCLE) * cycleOf(state.value)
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

const predictions = computed(() => localizePredictions('particle-in-a-box', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.evidence(views.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(views.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))
const levels = computed(() => LEVELS.filter((level) => level <= bound.value))
const ground = computed(() => energyOf(1))
const energies = computed(() => levels.value.map((level) => energyOf(level)))
const isMix = computed(() => state.value === 'mix')
const n = computed(() => (state.value === 'mix' ? 1 : state.value))
const mean = computed(() => meanAt(time.value))
const cycle = computed(() => cycleOf(state.value))
const inWalls = computed(() => (isFinite.value && !isMix.value ? probabilityInWalls(n.value, width.value, height.value) : 0))

// Curves across the box; with finite walls the plot also shows half a width of each wall.
const W = 600
const xRange = computed<[number, number]>(() => (isFinite.value ? [-width.value / 2, 1.5 * width.value] : [0, width.value]))
const xs = computed(() => ticks(xRange.value[0], xRange.value[1], 321))
const boxX = computed(() => linearScale(xRange.value, [52, W - 12]))
/** With finite walls, the scale fits the states shown: |ψ₁|² + |ψ₂|² bounds the superposition’s density at every time. */
const finitePeak = computed(() => Math.max(...xs.value.map((x) => (isMix.value
  ? finiteDensity(1, width.value, height.value, x, 0) + finiteDensity(2, width.value, height.value, x, 0)
  : finiteDensity(state.value, width.value, height.value, x, 0)))))
const densityMax = computed(() => (isFinite.value ? 1.15 * finitePeak.value : 4 / width.value))
const densityY = computed(() => linearScale([0, densityMax.value], [196, 12]))
const densityArea = computed(() => areaPath(xs.value.map((x) => [x, densityAt(x, time.value)] as const), boxX.value, densityY.value))
const startDensity = computed(() => linePath(xs.value.map((x) => [x, densityAt(x, 0)] as const), boxX.value, densityY.value))
const realMax = computed(() => (isFinite.value ? 1.15 * Math.sqrt(finitePeak.value) : 2 / Math.sqrt(width.value)))
const realY = computed(() => linearScale([-realMax.value, realMax.value], [128, 12]))
const realPath = computed(() => linePath(xs.value.map((x) => [x, amplitudeAt(x, time.value).re] as const), boxX.value, realY.value))
const xTicks = computed(() => ticks(xRange.value[0], xRange.value[1], 5))
const densityTicks = computed(() => ticks(0, densityMax.value, 3))

// ⟨x⟩ over time, from 0 to now, on an axis covering at least two cycles. The axis ends at a round number,
// so its ticks do not give away the period the swing prediction asks about.
const niceCeil = (value: number) => {
  const power = 10 ** Math.floor(Math.log10(value))
  return ([1, 2, 5, 10].find((m) => m * power >= value) ?? 10) * power
}
const traceEnd = computed(() => niceCeil(Math.max(2 * cycle.value, time.value)))
const traceX = computed(() => linearScale([0, traceEnd.value], [52, W - 12]))
const traceY = computed(() => linearScale([0, width.value], [136, 12]))
const tracePath = computed(() => linePath(ticks(0, time.value, 241).map((t) => [t, meanAt(t)] as const), traceX.value, traceY.value))
const timeTicks = computed(() => ticks(0, traceEnd.value, 5))

// The energy ladder: up to five levels, and with finite walls the top of the walls.
const ladderTop = computed(() => (isFinite.value ? 1.08 * height.value : energies.value[4]!))
const ladderY = computed(() => linearScale([0, ladderTop.value], [176, 14]))
const unshown = computed(() => (isFinite.value ? bound.value - levels.value.length : 0))
/** Label heights on the ladder, each at least one line above the one below, so close levels in a deep well never overlap. */
const ladderLabelY = computed(() => {
  const ys: number[] = []
  energies.value.forEach((energy, i) => ys.push(i === 0 ? ladderY.value(energy) + 4 : Math.min(ladderY.value(energy) + 4, ys[i - 1]! - 12)))
  return ys
})
const selected = (level: number) => (isMix.value ? level <= 2 : level === state.value)

const densityLabel = computed(() => (isFinite.value
  ? txf('Probability density across a well {width} nm wide with walls {height} eV high, and half a width into each wall, at t = {time} fs', { width: fixed(width.value, 1), height: fixed(height.value, 1), time: fixed(time.value, 2) })
  : txf('Probability density across a box {width} nm wide, at t = {time} fs', { width: fixed(width.value, 1), time: fixed(time.value, 2) })))
const realLabel = computed(() => txf('Real part of the wave function across the box, at t = {time} fs', { time: fixed(time.value, 2) }))
const traceLabel = computed(() => txf('Mean position ⟨x⟩ from 0 to {time} fs, between walls at 0 and {width} nm', { time: fixed(time.value, 2), width: fixed(width.value, 1) }))
const ladderLabel = computed(() => (isFinite.value
  ? txf('Bound energy levels for a well {width} nm wide with walls {height} eV high: {count} in all; the lowest is {energy} eV', {
    width: fixed(width.value, 1), height: fixed(height.value, 1), count: formatNumber(bound.value), energy: significant(ground.value, 3),
  })
  : txf('Energy levels n = 1 to 5 for a box {width} nm wide; the lowest is {energy} eV', { width: fixed(width.value, 1), energy: significant(ground.value, 3) })))
const z0 = computed(() => wellStrength(width.value, height.value))
const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
</script>

<template>
  <article class="lesson container">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Trap an electron between two walls it cannot pass. Predict which energies it can have and how its wave function behaves in time, then change the box and watch.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('Only some energies are allowed, and they depend on the size of the box.')"
      :prompt="tx('A guitar string can only vibrate at certain frequencies. What might limit the energies of an electron held between two walls?')"
      :action="tx('Lock in a prediction, choose a state, change the width or lower the walls, and play time.')"
      :reflect="tx('Why does the lowest energy grow as the box narrows, when nothing pushes the electron?')"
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
          <strong>{{ tx('Probability density |Ψ|²') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 236`" role="img" :aria-label="densityLabel">
            <template v-if="isFinite">
              <rect class="wall-region" :x="boxX(xRange[0])" y="8" :width="boxX(0) - boxX(xRange[0])" :height="densityY(0) - 8" />
              <rect class="wall-region" :x="boxX(width)" y="8" :width="boxX(xRange[1]) - boxX(width)" :height="densityY(0) - 8" />
            </template>
            <line :class="isFinite ? 'wall wall-finite' : 'wall'" :x1="boxX(0)" y1="8" :x2="boxX(0)" :y2="densityY(0)" />
            <line :class="isFinite ? 'wall wall-finite' : 'wall'" :x1="boxX(width)" y1="8" :x2="boxX(width)" :y2="densityY(0)" />
            <line class="axis" :x1="boxX(xRange[0])" :y1="densityY(0)" :x2="boxX(xRange[1])" :y2="densityY(0)" />
            <path class="area" :d="densityArea" />
            <path v-if="time > 0" class="curve-dashed" :d="startDensity" />
            <text v-for="t in xTicks" :key="t" class="tick" :x="boxX(t)" y="214" text-anchor="middle">{{ fixed(t, 2) }}</text>
            <text v-for="t in densityTicks" :key="t" class="tick" x="46" :y="densityY(t) + 4" text-anchor="end">{{ fixed(t, 1) }}</text>
            <text class="axis-title" :x="boxX(width / 2)" y="232" text-anchor="middle">{{ tx('Position in the box (nm)') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="box"></i>{{ tx('Density now, per nm') }}</span>
            <span v-if="time > 0"><i class="dashed"></i>{{ tx('Density at t = 0') }}</span>
            <span v-if="isFinite"><i class="wall-key"></i>{{ txf('Inside the walls, where V = {height} eV', { height: fixed(height, 1) }) }}</span>
          </p>
          <strong>{{ tx('Real part of Ψ') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 140`" role="img" :aria-label="realLabel">
            <line :class="isFinite ? 'wall wall-finite' : 'wall'" :x1="boxX(0)" y1="8" :x2="boxX(0)" y2="132" />
            <line :class="isFinite ? 'wall wall-finite' : 'wall'" :x1="boxX(width)" y1="8" :x2="boxX(width)" y2="132" />
            <line class="grid-line" :x1="boxX(xRange[0])" :y1="realY(0)" :x2="boxX(xRange[1])" :y2="realY(0)" />
            <path class="curve-alt" :d="realPath" />
          </svg>
          <strong>{{ tx('Mean position ⟨x⟩ over time') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 176`" role="img" :aria-label="traceLabel">
            <line class="axis" :x1="traceX(0)" :y1="traceY(0)" :x2="traceX(traceEnd)" :y2="traceY(0)" />
            <line class="grid-line" :x1="traceX(0)" :y1="traceY(width)" :x2="traceX(traceEnd)" :y2="traceY(width)" />
            <line class="grid-line" :x1="traceX(0)" :y1="traceY(width / 2)" :x2="traceX(traceEnd)" :y2="traceY(width / 2)" />
            <path class="curve" :d="tracePath" />
            <text v-for="t in timeTicks" :key="t" class="tick" :x="traceX(t)" y="154" text-anchor="middle">{{ significant(t, 3) }}</text>
            <text class="tick" x="46" :y="traceY(0) + 4" text-anchor="end">{{ fixed(0, 1) }}</text>
            <text class="tick" x="46" :y="traceY(width) + 4" text-anchor="end">{{ fixed(width, 1) }}</text>
            <text class="axis-title" :x="traceX(traceEnd / 2)" y="172" text-anchor="middle">{{ tx('Time (fs)') }}</text>
          </svg>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Lowest energy E₁') }}</span><strong>{{ significant(ground, 3) }} eV</strong></div>
            <div v-if="!isMix"><span>{{ tx('Energy of this state') }}</span><strong>{{ significant(energies[n - 1]!, 3) }} eV</strong></div>
            <div v-else><span>{{ tx('Energies of the two states') }}</span><strong>{{ significant(energies[0]!, 3) }} eV, {{ significant(energies[1]!, 3) }} eV</strong></div>
            <div><span>{{ tx('Time t') }}</span><strong>{{ fixed(time, 2) }} fs</strong></div>
            <div><span>{{ tx('Mean position ⟨x⟩') }}</span><strong>{{ fixed(mean, 3) }} nm</strong></div>
            <div v-if="intermediate && !isMix && !isFinite" class="wide"><span>{{ tx('Wavelength 2L/n of this state') }}</span><strong>{{ fixed((2 * width) / n, 3) }} nm</strong></div>
            <div v-if="isFinite"><span>{{ tx('Bound states') }}</span><strong>{{ formatNumber(bound) }}</strong></div>
            <div v-if="isFinite && intermediate && !isMix"><span>{{ tx('Probability inside the walls') }}</span><strong>{{ fixed(inWalls * 100, 1) }} %</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <label class="control-label" :for="`${id}-width`"><span>{{ tx('Box width L') }}</span><strong>{{ fixed(width, 1) }} nm</strong></label>
          <input :id="`${id}-width`" v-model.number="width" type="range" v-bind="WIDTH" />
          <strong :id="`${id}-walls`">{{ tx('Walls') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-walls`">
            <button type="button" class="btn btn-small" :aria-pressed="walls === 'infinite'" @click="walls = 'infinite'">{{ tx('Infinitely high') }}</button>
            <button type="button" class="btn btn-small" :aria-pressed="walls === 'finite'" @click="walls = 'finite'">{{ tx('Finite height') }}</button>
          </div>
          <template v-if="isFinite">
            <label class="control-label" :for="`${id}-height`"><span>{{ tx('Wall height V₀') }}</span><strong>{{ fixed(height, 1) }} eV</strong></label>
            <input :id="`${id}-height`" v-model.number="height" type="range" v-bind="HEIGHT" />
          </template>
          <strong :id="`${id}-state`">{{ tx('State') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-state`">
            <button v-for="choice in STATE_CHOICES.filter((c) => c !== 'mix')" :key="choice" type="button" class="btn btn-small" :aria-pressed="state === choice" :disabled="(choice as number) > bound" @click="state = choice">n = {{ formatNumber(choice as number) }}</button>
            <button type="button" class="btn btn-small" :aria-pressed="isMix" :disabled="bound < 2" @click="state = 'mix'">{{ tx('Superposition of n = 1 and n = 2') }}</button>
          </div>
          <p v-if="isFinite && bound < 5" class="small muted">{{ bound === 1 ? tx('This well holds only one state.') : txf('This well holds only {count} states.', { count: formatNumber(bound) }) }}</p>
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="togglePlay">{{ playing ? tx('Pause time') : tx('Play time') }}</button>
            <button class="btn" type="button" @click="resetTime">{{ tx('Set the time back to zero') }}</button>
          </div>
          <strong>{{ tx('Energy levels') }}</strong>
          <svg class="lab-plot ladder" viewBox="0 0 240 190" role="img" :aria-label="ladderLabel">
            <line class="axis" x1="20" y1="8" x2="20" y2="180" />
            <template v-if="isFinite">
              <line class="top-line" x1="20" :y1="ladderY(height)" x2="236" :y2="ladderY(height)" />
              <text class="tick" x="236" :y="ladderY(height) - 5" text-anchor="end">V₀ = {{ fixed(height, 1) }} eV</text>
            </template>
            <g v-for="(energy, i) in energies" :key="i">
              <line :class="selected(i + 1) ? 'rung rung-on' : 'rung'" x1="28" :y1="ladderY(energy)" x2="120" :y2="ladderY(energy)" />
              <text class="tick" x="128" :y="ladderLabelY[i]">n = {{ formatNumber(i + 1) }} · {{ significant(energy, 3) }} eV</text>
            </g>
          </svg>
          <p v-if="unshown === 1" class="small muted">{{ tx('One more bound state lies above n = 5.') }}</p>
          <p v-else-if="unshown > 1" class="small muted">{{ txf('{count} more bound states lie above n = 5.', { count: formatNumber(unshown) }) }}</p>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Allowed energies') }}</h3>
        <p>{{ tx('Only whole numbers of half-wavelengths fit between the walls, so the wavelength, the momentum and the energy can take only certain values:') }}</p>
        <MathFormula display :tex="`\\lambda_n = \\frac{2L}{n}, \\qquad E_n = \\frac{n^2 h^2}{8 m L^2}, \\qquad E_1 = ${texNumber(ground, 3)}\\,\\text{eV} \\quad (L = ${texNumber(width, 2)}\\,\\text{nm})`" />
        <p>{{ tx('Halving L multiplies every energy by four; the energies of the levels grow as n²: 1, 4, 9, 16, 25.') }}</p>
        <p>{{ tx('With walls of finite height the wave function reaches into the walls, so every energy is lower than these, and only states with energies below the top of the walls stay bound.') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('States and their phases') }}</h3>
          <p>{{ tx('Each energy has a normalised wave function, and in time it only turns its phase, so its density never changes:') }}</p>
          <MathFormula display tex="\psi_n(x) = \sqrt{\frac{2}{L}}\,\sin\frac{n\pi x}{L}, \qquad \Psi_n(x,t) = \psi_n(x)\,e^{-iE_n t/\hbar}, \qquad |\Psi_n|^2 = |\psi_n|^2" />
          <p>{{ tx('In a superposition, the two phases turn at different rates, and the density repeats when their difference has turned once:') }}</p>
          <MathFormula display :tex="`\\Psi = \\tfrac{1}{\\sqrt2}\\left(\\psi_1 e^{-iE_1t/\\hbar} + \\psi_2 e^{-iE_2t/\\hbar}\\right), \\qquad T = \\frac{h}{E_2 - E_1} = ${texNumber(cycleTime('mix', width), 3)}\\,\\text{fs}`" />
          <h3>{{ tx('Finite walls') }}</h3>
          <p>{{ tx('Inside the walls, where V₀ is greater than E, the wave function decays instead of oscillating. Measured from the centre of the well, of half-width a = L/2, a state with even symmetry is:') }}</p>
          <MathFormula display tex="\psi(x) = \begin{cases} A\cos kx, & |x| < a \\ A\cos(ka)\,e^{-\kappa(|x| - a)}, & |x| > a \end{cases} \qquad k = \frac{\sqrt{2mE}}{\hbar}, \quad \kappa = \frac{\sqrt{2m(V_0 - E)}}{\hbar}" />
          <p>{{ tx('The wave function and its slope must match at the walls. That allows only certain energies: for a state with even symmetry, the solutions of the first equation; for one with odd symmetry, of the second:') }}</p>
          <MathFormula display tex="k\tan(ka) = \kappa, \qquad -k\cot(ka) = \kappa" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('Solving the Schrödinger equation') }}</h3>
          <p>{{ tx('Inside the box the potential is zero, and the wave function must vanish at both walls. Only the solutions below satisfy both conditions; ψₙ has n − 1 nodes inside the box:') }}</p>
          <MathFormula display tex="-\frac{\hbar^2}{2m}\frac{d^2\psi}{dx^2} = E\psi, \quad \psi(0) = \psi(L) = 0 \;\Rightarrow\; k_n = \frac{n\pi}{L}, \quad E_n = \frac{\hbar^2 k_n^2}{2m}" />
          <p>{{ tx('For the equal superposition, the mean position swings about the centre with the period T:') }}</p>
          <MathFormula display tex="\langle x \rangle(t) = \frac{L}{2} - \frac{16L}{9\pi^2}\cos\left(\frac{2\pi t}{T}\right)" />
          <h3>{{ tx('How many states a finite well holds') }}</h3>
          <p>{{ tx('With z = ka and the well’s strength z₀ = a√(2mV₀)/ħ, the matching conditions become equations in z alone. State n has its z between (n − 1)π/2 and nπ/2, and exists only if z₀ is greater than (n − 1)π/2:') }}</p>
          <MathFormula display :tex="`z\\tan z = \\sqrt{z_0^2 - z^2}, \\qquad N = \\left\\lceil \\frac{2z_0}{\\pi} \\right\\rceil, \\qquad z_0 = ${texNumber(z0, 3)} \\quad (L = ${texNumber(width, 2)}\\,\\text{nm}, \\ V_0 = ${texNumber(height, 2)}\\,\\text{eV})`" />
          <p>{{ tx('However small z₀ is, the first equation has a solution, so a well in one dimension always holds at least one state.') }}</p>
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('One electron in one dimension between two walls, either infinitely high or of a finite height V₀, with no other forces and no spin, and slow enough that relativity does not matter. Every curve and number is calculated exactly from this model; with finite walls the energies are the roots of the matching conditions, found to machine precision. Nothing is sampled or measured.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, lower the walls to a finite barrier, and see whether the particle can get through.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.wall { stroke: var(--text); stroke-width: 4; }
.rung { stroke: var(--border-strong); stroke-width: 2; }
.rung-on { stroke: var(--accent); stroke-width: 4; }
.ladder { max-width: 320px; }
.wall-finite { stroke-width: 2; stroke-dasharray: 6 4; }
.wall-region { fill: var(--border); opacity: .45; }
.lab-legend i.wall-key { height: 12px; border: none; background: var(--border); opacity: .8; }
.top-line { stroke: var(--warn); stroke-width: 1.5; stroke-dasharray: 5 4; }
.small { font-size: .85rem; margin: 0; }
</style>
