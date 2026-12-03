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
import { fixed, formatNumber, significant, texNumber } from '@/i18n/formatters'
import { getLocalizedExperiment } from '@/i18n/home-catalog'
import { translate } from '@/i18n/messages'
import { atLeast, isLevel } from '@/levels'
import { IMPLEMENTED_EXPERIMENTS } from '@/modules'
import { createRandom, freshSeed, isSeed, sampleFromTable } from '@/physics'
import { areaPath, linePath, linearScale, ticks } from '@/experiments/plot'
import { localizeDoubleSlitText } from './copy'
import { MEANING } from './meaning'
import {
  BINS, DEFAULTS, ENERGY, SCREEN_DISTANCE, SCREEN_HALF_WIDTH, SEPARATION, SLIT_SETTINGS, SLIT_WIDTH, binProbabilities, detectionTable, histogram, setupFor, spacing,
  type DetectionRun, type SlitSetting,
} from './model'
import { PREDICTIONS, requiredFor } from './predictions'

/** Electrons sent through two slits one at a time: each lands at one point, and the points build the pattern. */
const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeDoubleSlitText(value, locale.value)
const txf = (template: string, values: Record<string, string>) => tx(template).replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`)
const EXPERIMENT = IMPLEMENTED_EXPERIMENTS.find((e) => e.id === 'double-slit')!

const readSetting = (value: unknown): SlitSetting | null => (SLIT_SETTINGS.includes(value as SlitSetting) ? (value as SlitSetting) : null)
const readSeed = (value: unknown): number | null => (typeof value === 'string' && /^\d+$/.test(value) && isSeed(Number(value)) ? Number(value) : null)
const energy = ref(snapToRange(route.query.energy, ENERGY, DEFAULTS.energy))
const separation = ref(snapToRange(route.query.separation, SEPARATION, DEFAULTS.separation))
const setting = ref<SlitSetting>(readSetting(route.query.slits) ?? 'both')
const seed = ref(readSeed(route.query.seed) ?? freshSeed())
const showModel = ref(false)
if (isLevel(route.query.level)) level.value = route.query.level

let random = createRandom(seed.value)
const runs = shallowRef<DetectionRun[]>([])
function startAgain(next: number): void {
  seed.value = next
  random = createRandom(next)
  runs.value = []
}
useQuerySync({
  sources: [energy, separation, setting, seed, level],
  write: () => ({ level: level.value, energy: queryNumber(energy.value), separation: queryNumber(separation.value), slits: setting.value, seed: String(seed.value) }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    energy.value = snapToRange(query.energy, ENERGY, energy.value)
    separation.value = snapToRange(query.separation, SEPARATION, separation.value)
    setting.value = readSetting(query.slits) ?? setting.value
    const next = readSeed(query.seed)
    if (next !== null && next !== seed.value) startAgain(next)
  },
})

const table = computed(() => detectionTable(energy.value, separation.value, setting.value))
function send(count: number): void {
  const positions: number[] = []
  const heights: number[] = []
  for (let i = 0; i < count; i++) {
    positions.push(sampleFromTable(table.value, random))
    heights.push(random.next())
  }
  runs.value = [...runs.value, { energy: energy.value, separation: separation.value, setting: setting.value, positions, heights }]
}

const predictions = computed(() => localizePredictions('double-slit', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.evidence(runs.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(runs.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))
const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// The detections with the current setup.
const here = computed(() => runs.value.filter((r) => r.energy === energy.value && r.separation === separation.value && r.setting === setting.value))
const positions = computed(() => here.value.flatMap((r) => r.positions))
const heights = computed(() => here.value.flatMap((r) => r.heights))
const detections = computed(() => positions.value.length)
const total = computed(() => runs.value.reduce((sum, r) => sum + r.positions.length, 0))
const DOTS = 4000
const dots = computed(() => {
  const from = Math.max(0, detections.value - DOTS)
  return positions.value.slice(from).map((x, i) => [x, heights.value[from + i]!] as const)
})
const counts = computed(() => histogram(positions.value))
const model = computed(() => binProbabilities(energy.value, separation.value, setting.value))
const wavelength = computed(() => setupFor(energy.value, separation.value).wavelength)
const stripeSpacing = computed(() => spacing(energy.value, separation.value))
const needed = computed(() => (setting.value === 'both' || setting.value === 'which-path' ? requiredFor(energy.value, separation.value, setting.value) : null))

// Plots: positions in mm.
const W = 600
const screenX = linearScale([-SCREEN_HALF_WIDTH * 1e3, SCREEN_HALF_WIDTH * 1e3], [12, W - 12])
const plotX = linearScale([-SCREEN_HALF_WIDTH * 1e3, SCREEN_HALF_WIDTH * 1e3], [52, W - 12])
const xTicks = ticks(-SCREEN_HALF_WIDTH * 1e3, SCREEN_HALF_WIDTH * 1e3, 5)
const expected = computed(() => model.value.map((p) => p * detections.value))
const yMax = computed(() => Math.max(1, ...counts.value, ...(showModel.value ? expected.value : [])) * 1.1)
const plotY = computed(() => linearScale([0, yMax.value], [196, 12]))
const yTicks = computed(() => [...new Set(ticks(0, yMax.value / 1.1, 3).map((v) => Math.round(v)))])
const binWidth = (2 * SCREEN_HALF_WIDTH * 1e3) / BINS
const bars = computed(() => counts.value.map((count, b) => ({ x: plotX(-SCREEN_HALF_WIDTH * 1e3 + b * binWidth), width: plotX(binWidth) - plotX(0), y: plotY.value(count), height: plotY.value(0) - plotY.value(count) })))
const modelPath = computed(() => linePath(expected.value.map((v, b) => [-SCREEN_HALF_WIDTH * 1e3 + (b + 0.5) * binWidth, v] as const), plotX, plotY.value))
const modelArea = computed(() => areaPath(expected.value.map((v, b) => [-SCREEN_HALF_WIDTH * 1e3 + (b + 0.5) * binWidth, v] as const), plotX, plotY.value))

const settingLabel = computed<Record<SlitSetting, string>>(() => ({ both: tx('Both slits open'), left: tx('Left slit only'), right: tx('Right slit only'), 'which-path': tx('Which-path detector on') }))
const screenLabel = computed(() => txf('{count} detections on the screen with this setup; each dot is one electron', { count: formatNumber(detections.value) }))
const histogramLabel = computed(() =>
  txf('Histogram of {count} detections across the screen, from {from} mm to {to} mm, in {bins} bins', {
    count: formatNumber(detections.value), from: fixed(-SCREEN_HALF_WIDTH * 1e3, 1), to: fixed(SCREEN_HALF_WIDTH * 1e3, 1), bins: formatNumber(BINS),
  }),
)
const title = computed(() => getLocalizedExperiment(EXPERIMENT, locale.value).title)
const next = computed(() => nextExperiment(EXPERIMENT.path, locale.value))
const seedText = computed(() => formatNumber(seed.value, { useGrouping: false }))
const section = (key: Parameters<typeof translate>[1]) => translate(locale.value, key)
</script>

<template>
  <article class="lesson container">
    <header class="lesson-head">
      <p class="eyebrow">{{ experimentEyebrow(EXPERIMENT.path, locale) }}</p>
      <h1>{{ title }}</h1>
      <p class="lead">{{ tx('Electrons pass a barrier with two narrow slits, one at a time, and each lands somewhere on a screen. Predict what many of them will build up, then send them and see.') }}</p>
    </header>
    <ShareExperiment />
    <ExperimentGuide
      :focus="tx('A single electron lands at one point; a pattern appears only in many.')"
      :prompt="tx('If electrons are small particles, what pattern would many of them make? What if each behaves like a wave?')"
      :action="tx('Lock in a prediction, choose which slits are open, and send electrons one at a time, then in batches.')"
      :reflect="tx('What changes when the apparatus records which slit each electron went through, and why?')"
    />
    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ section('experiment.section.predict') }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. Each electron lands at random, so each explanation unlocks only when enough electrons have landed to tell the options apart.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(prediction, i) in predictions" :key="prediction.id" :prediction="prediction" :evidence="evidence[prediction.id] ?? { kind: 'none' }" :hint="hints[prediction.id]" :index="i + 1" />
      </div>
    </section>
    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ section('experiment.section.experiment') }}</h2>
      <ResultKind kind="simulated" />
      <div class="lab-grid">
        <div class="card results">
          <strong>{{ tx('The screen') }}</strong>
          <svg class="lab-plot screen" :viewBox="`0 0 ${W} 120`" role="img" :aria-label="screenLabel">
            <rect x="0" y="0" :width="W" height="120" rx="8" class="screen-bg" />
            <circle v-for="(dot, i) in dots" :key="i" :cx="screenX(dot[0] * 1e3)" :cy="8 + dot[1] * 104" r="1.6" class="screen-dot" />
          </svg>
          <strong>{{ tx('Where the electrons landed') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 236`" role="img" :aria-label="histogramLabel">
            <line class="axis" :x1="plotX(xTicks[0]!)" :y1="plotY(0)" :x2="plotX(xTicks[4]!)" :y2="plotY(0)" />
            <line class="axis" :x1="plotX(xTicks[0]!)" y1="12" :x2="plotX(xTicks[0]!)" :y2="plotY(0)" />
            <path v-if="showModel && detections" class="area model-area" :d="modelArea" />
            <rect v-for="(bar, b) in bars" :key="b" class="bar" :x="bar.x" :y="bar.y" :width="Math.max(0, bar.width - 0.6)" :height="bar.height" />
            <path v-if="showModel && detections" class="curve-alt" :d="modelPath" />
            <text v-for="t in xTicks" :key="t" class="tick" :x="plotX(t)" y="214" text-anchor="middle">{{ fixed(t, 2) }}</text>
            <text v-for="t in yTicks" :key="t" class="tick" x="46" :y="plotY(t) + 4" text-anchor="end">{{ formatNumber(t) }}</text>
            <text class="axis-title" :x="plotX(0)" y="232" text-anchor="middle">{{ tx('Position on the screen (mm)') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="box"></i>{{ tx('Detections per bin') }}</span>
            <span v-if="showModel"><i class="alt"></i>{{ tx('Expected from the model') }}</span>
          </p>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Detections with this setup') }}</span><strong>{{ formatNumber(detections) }}</strong></div>
            <div><span>{{ tx('Detections with every setup') }}</span><strong>{{ formatNumber(total) }}</strong></div>
            <div><span>{{ tx('Electron wavelength λ') }}</span><strong>{{ significant(wavelength * 1e12, 3) }} pm</strong></div>
            <div v-if="intermediate"><span>{{ tx('Stripe spacing λL/d') }}</span><strong>{{ significant(stripeSpacing * 1e3, 3) }} mm</strong></div>
            <div v-if="advanced" class="wide"><span>{{ tx('Detections needed to tell stripes from a smooth band with this setup') }}</span><strong>{{ needed === null ? '—' : formatNumber(needed) }}</strong></div>
          </div>
        </div>
        <aside class="card controls">
          <strong :id="`${id}-slits`">{{ tx('Slits') }}</strong>
          <div class="toggle-group" role="group" :aria-labelledby="`${id}-slits`">
            <button v-for="option in SLIT_SETTINGS" :key="option" type="button" class="btn btn-small" :aria-pressed="setting === option" @click="setting = option">{{ settingLabel[option] }}</button>
          </div>
          <label class="control-label" :for="`${id}-energy`"><span>{{ tx('Electron energy') }}</span><strong>{{ formatNumber(energy) }} eV</strong></label>
          <input :id="`${id}-energy`" v-model.number="energy" type="range" v-bind="ENERGY" />
          <label class="control-label" :for="`${id}-separation`"><span>{{ tx('Slit separation d') }}</span><strong>{{ formatNumber(separation) }} nm</strong></label>
          <input :id="`${id}-separation`" v-model.number="separation" type="range" v-bind="SEPARATION" />
          <div class="run-buttons">
            <button class="btn btn-primary" type="button" @click="send(1)">{{ tx('Send 1 electron') }}</button>
            <button class="btn btn-primary" type="button" @click="send(10)">{{ tx('Send 10 electrons') }}</button>
            <button class="btn btn-primary" type="button" @click="send(100)">{{ tx('Send 100 electrons') }}</button>
            <button class="btn btn-primary" type="button" @click="send(1000)">{{ tx('Send 1000 electrons') }}</button>
          </div>
          <label class="check"><input v-model="showModel" type="checkbox" /> {{ tx('Show the pattern the model expects') }}</label>
          <button class="btn" type="button" @click="startAgain(freshSeed())">{{ tx('Start again with a new random seed') }}</button>
          <p class="small muted"><span>{{ tx('Random seed') }}</span> <strong class="seed">{{ seedText }}</strong></p>
          <p class="small muted">{{ tx('The same seed and the same presses give the same detections. A shared link carries the seed, so a class can replay one sample together.') }}</p>
        </aside>
      </div>
    </section>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.mathematicsDisclosure') }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ section('experiment.section.mathematics') }}</h2>
        <h3>{{ tx('Where the stripes are') }}</h3>
        <p>{{ tx('Bright stripes appear where the paths from the two slits differ by a whole number of wavelengths. On a distant screen, neighbouring stripes are a distance λL/d apart:') }}</p>
        <MathFormula display :tex="`d\\sin\\theta = m\\lambda, \\qquad \\Delta x \\approx \\frac{\\lambda L}{d} = \\frac{${texNumber(wavelength * 1e12, 3)}\\,\\text{pm} \\times ${texNumber(SCREEN_DISTANCE, 1)}\\,\\text{m}}{${texNumber(separation, 3)}\\,\\text{nm}} = ${texNumber(stripeSpacing * 1e3, 3)}\\,\\text{mm}`" />
        <template v-if="intermediate">
          <h3>{{ tx('Amplitudes add, then square') }}</h3>
          <p>{{ tx('An electron of momentum p has wavelength λ = h/p. Each slit contributes an amplitude; the probability of landing at x is the squared magnitude of their sum, which has a cross term that makes the stripes:') }}</p>
          <MathFormula display tex="\lambda = \frac{h}{p} = \frac{h}{\sqrt{2mK}}, \qquad P(x) = |\psi_1 + \psi_2|^2 = |\psi_1|^2 + |\psi_2|^2 + 2\,\mathrm{Re}\left(\psi_1^{*}\psi_2\right)" />
          <p>{{ tx('With the slit recorded, the alternatives are distinguishable and the cross term is gone:') }}</p>
          <MathFormula display tex="P_{\text{which-path}}(x) = |\psi_1|^2 + |\psi_2|^2" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('The full pattern, and when the sample decides') }}</h3>
          <p>{{ tx('For slits of width a, each single-slit amplitude is a sinc function, which sets the envelope of the stripes:') }}</p>
          <MathFormula display :tex="`I(\\theta) \\propto \\cos^2\\!\\left(\\frac{\\pi d \\sin\\theta}{\\lambda}\\right) \\mathrm{sinc}^2\\!\\left(\\frac{\\pi a \\sin\\theta}{\\lambda}\\right), \\qquad a = ${texNumber(SLIT_WIDTH * 1e9, 2)}\\,\\text{nm}`" />
          <p>{{ tx('A sample of N detections with counts N_b in each bin is compared with a candidate pattern q_b by the chi-squared statistic. The prediction cards wait until the true pattern would give a statistic above the 95 % critical value in about 95 % of samples:') }}</p>
          <MathFormula display tex="\chi^2 = \sum_b \frac{(N_b - N q_b)^2}{N q_b}, \qquad \chi^2 > \chi^2_{0.95}(B - 1)" />
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('A far-field model: the screen is 1 m from the slits, every electron has the same energy, and each slit is 60 nm wide with perfect edges. The which-path detector records the slit perfectly and changes nothing else. Each detection is drawn by a seeded pseudo-random generator from the model’s probabilities: the dots are simulated, not measured.') }}</p>
      </section>
    </details>
    <nav class="next card" :aria-label="section('experiment.section.nextSteps')">
      <p>{{ tx('Next, follow a single electron’s wave function in time, and see what happens to its width.') }}</p>
      <span class="nav-links">
        <RouterLink v-if="next" :to="next.path">{{ next.title }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.screen-bg { fill: #10102a; }
.screen-dot { fill: #9ff0c8; }
.model-area { fill: var(--warn-soft); stroke: none; opacity: .7; }
.check { display: flex; align-items: center; gap: 8px; font-size: .9rem; }
.check input { accent-color: var(--accent); width: 18px; height: 18px; }
.seed { font-variant-numeric: tabular-nums; }
</style>
