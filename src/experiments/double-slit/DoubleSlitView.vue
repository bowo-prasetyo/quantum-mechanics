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
  DATASETS, type Dataset, type DetectionRun, type Look, type SlitSetting,
} from './model'
import { PREDICTIONS, modelBearsOn, requiredFor } from './predictions'
import { modelMayShow, openPredictions } from '@/experiments/prediction'
import { COMPARED, COMPARED_54_VOLT, ROW_SPACING_NARROW, ROW_SPACING_WIDE, BEAM_54_VOLT, deBroglieAngstrom } from './published'
import {
  C60_MASS, C60_MASS_U, FIRST_ORDER_ANGLE, FIRST_ORDER_BAND, FIRST_ORDER_OFFSET, FITTED_PEAK_SPEED, FITTED_SPEED_SPREAD, FITTED_SLIT_WIDTH_NM, GRATING_PERIOD, GRATING_TO_DETECTOR,
  HALF_MAXIMUM_SPEEDS, MASS_IN_ELECTRON_MASSES, MOST_PROBABLE_SPEED, OVEN_TEMPERATURE, PERIOD_IN_WAVELENGTHS, PRINTED_SPEED_SPREAD, PRINTED_WAVELENGTH_PM, SIZE_RATIO,
  SPECIFIED_SLIT_WIDTH_NM, SPEED_FIT, THERMAL_PHOTONS, WAVELENGTH as C60_WAVELENGTH,
} from './c60'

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
// Which published data sets are shown is part of what a shared link shows: data=davisson-germer, data=c60, or both, comma-separated.
const readData = (value: unknown): Dataset[] => (typeof value === 'string' ? DATASETS.filter((d) => value.split(',').includes(d)) : [])
const initialData = readData(route.query.data)
const published = ref(initialData.includes('davisson-germer'))
const molecules = ref(initialData.includes('c60'))
if (isLevel(route.query.level)) level.value = route.query.level

const shownData = computed<Dataset[]>(() => DATASETS.filter((d) => (d === 'c60' ? molecules.value : published.value)))

let random = createRandom(seed.value)
const runs = shallowRef<DetectionRun[]>([])
function startAgain(next: number): void {
  seed.value = next
  random = createRandom(next)
  runs.value = []
}
useQuerySync({
  sources: [energy, separation, setting, seed, level, published, molecules],
  write: () => ({
    level: level.value, energy: queryNumber(energy.value), separation: queryNumber(separation.value), slits: setting.value, seed: String(seed.value),
    ...(shownData.value.length ? { data: shownData.value.join(',') } : {}),
  }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    const data = readData(query.data)
    if (data.includes('davisson-germer')) published.value = true
    if (data.includes('c60')) molecules.value = true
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
// Everything the predictions can see: the runs of electrons, and whether the published measurements were shown.
const looks = computed<Look[]>(() => [...runs.value, ...shownData.value.map((dataset) => ({ published: dataset }))])
const evidence = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.evidence(looks.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(looks.value) ?? null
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
// The newest detection is drawn in the brand's amber, the one point to watch.
const newest = computed(() => dots.value.at(-1) ?? null)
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
// Model values wait for the evidence: the expected pattern stays hidden while a prediction about this setup is open.
const open = computed(() => openPredictions(PREDICTIONS, looks.value, level.value))
const modelWaits = computed(() => showModel.value && !modelMayShow(open.value, modelBearsOn(setting.value, energy.value)))
const modelShown = computed(() => showModel.value && !modelWaits.value)
// The wavelength, λ = h/p, halves when the energy is quadrupled: it answers the prediction about the stripes' spacing.
const wavelengthShown = computed(() => modelMayShow(open.value, ['spacing']))
// The detections needed to tell stripes from a smooth band presume the stripes: it bears on the predictions about this setup.
const neededShown = computed(() => modelMayShow(open.value, modelBearsOn(setting.value, energy.value)))
const readoutsWait = computed(() => !wavelengthShown.value || (advanced.value && !neededShown.value))
const expected = computed(() => model.value.map((p) => p * detections.value))
const yMax = computed(() => Math.max(1, ...counts.value, ...(modelShown.value ? expected.value : [])) * 1.1)
const plotY = computed(() => linearScale([0, yMax.value], [196, 12]))
const yTicks = computed(() => [...new Set(ticks(0, yMax.value / 1.1, 3).map((v) => Math.round(v)))])
const binWidth = (2 * SCREEN_HALF_WIDTH * 1e3) / BINS
const bars = computed(() => counts.value.map((count, b) => ({ x: plotX(-SCREEN_HALF_WIDTH * 1e3 + b * binWidth), width: plotX(binWidth) - plotX(0), y: plotY.value(count), height: plotY.value(0) - plotY.value(count) })))
const modelPath = computed(() => linePath(expected.value.map((v, b) => [-SCREEN_HALF_WIDTH * 1e3 + (b + 0.5) * binWidth, v] as const), plotX, plotY.value))
const modelArea = computed(() => areaPath(expected.value.map((v, b) => [-SCREEN_HALF_WIDTH * 1e3 + (b + 0.5) * binWidth, v] as const), plotX, plotY.value))

const settingLabel = computed<Record<SlitSetting, string>>(() => ({ both: tx('Both slits open'), left: tx('Left slit only'), right: tx('Right slit only'), 'which-path': tx('Which-path detector on') }))
const screenLabel = computed(() => newest.value
  ? txf('{count} detections on the screen with this setup; each dot is one electron, and the newest, ringed in amber, is at {x} mm', { count: formatNumber(detections.value), x: fixed(newest.value[0] * 1e3, 2) })
  : txf('{count} detections on the screen with this setup; each dot is one electron', { count: formatNumber(detections.value) }))
const histogramLabel = computed(() =>
  txf('Histogram of {count} detections across the screen, from {from} mm to {to} mm, in {bins} bins', {
    count: formatNumber(detections.value), from: fixed(-SCREEN_HALF_WIDTH * 1e3, 1), to: fixed(SCREEN_HALF_WIDTH * 1e3, 1), bins: formatNumber(BINS),
  }),
)
// Davisson and Germer’s beams: the wavelength each beam’s angle gives, d sin θ, against h/p from its voltage, in ångström.
const dataX = linearScale([1, 2.3], [52, W - 12])
const dataY = linearScale([1, 2.3], [196, 12])
const dataTicks = [1.2, 1.6, 2.0]
const within = COMPARED.filter((c) => Math.abs(c.ratio - 1) < 0.03).length
const farthest = COMPARED.reduce((a, b) => (Math.abs(b.ratio - 1) > Math.abs(a.ratio - 1) ? b : a))
const dataLabel = computed(() => txf('Wavelengths from the angles of {count} beams against h/p from their voltages, with the line where the two are equal; {within} lie within 3 % of it', {
  count: formatNumber(COMPARED.length), within: formatNumber(within),
}))
// C₆₀: where the printed speeds put the first-order peaks, in µm from the straight-through beam.
const molX = linearScale([-60, 60], [24, W - 24])
const molTicks = [-60, -40, -20, 0, 20, 40, 60]
const offsetUm = FIRST_ORDER_OFFSET * 1e6
const band = { near: FIRST_ORDER_BAND.near * 1e6, far: FIRST_ORDER_BAND.far * 1e6 }
const moleculeLabel = computed(() => txf('Where the measured speeds put the first-order peaks: {offset} µm either side of the straight-through beam at the most probable speed, spread from {near} to {far} µm by the range of speeds', {
  offset: fixed(offsetUm, 1), near: fixed(band.near, 1), far: fixed(band.far, 1),
}))
const unitConstant = deBroglieAngstrom(1)
const unitDifference = (unitConstant / Math.sqrt(150) - 1) * 100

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
            <g v-if="newest" class="newest">
              <circle class="newest-ring" :cx="screenX(newest[0] * 1e3)" :cy="8 + newest[1] * 104" r="7.5" />
              <circle class="newest-detection" :cx="screenX(newest[0] * 1e3)" :cy="8 + newest[1] * 104" r="3.6" />
            </g>
          </svg>
          <p v-if="newest" class="lab-legend"><span><i class="newest"></i>{{ tx('Newest detection') }}</span></p>
          <strong>{{ tx('Where the electrons landed') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 236`" role="img" :aria-label="histogramLabel">
            <line class="axis" :x1="plotX(xTicks[0]!)" :y1="plotY(0)" :x2="plotX(xTicks[4]!)" :y2="plotY(0)" />
            <line class="axis" :x1="plotX(xTicks[0]!)" y1="12" :x2="plotX(xTicks[0]!)" :y2="plotY(0)" />
            <path v-if="modelShown && detections" class="area model-area" :d="modelArea" />
            <rect v-for="(bar, b) in bars" :key="b" class="bar" :x="bar.x" :y="bar.y" :width="Math.max(0, bar.width - 0.6)" :height="bar.height" />
            <path v-if="modelShown && detections" class="curve-alt" :d="modelPath" />
            <text v-for="t in xTicks" :key="t" class="tick" :x="plotX(t)" y="214" text-anchor="middle">{{ fixed(t, 2) }}</text>
            <text v-for="t in yTicks" :key="t" class="tick" x="46" :y="plotY(t) + 4" text-anchor="end">{{ formatNumber(t) }}</text>
            <text class="axis-title" :x="plotX(0)" y="232" text-anchor="middle">{{ tx('Position on the screen (mm)') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="box"></i>{{ tx('Detections per bin') }}</span>
            <span v-if="modelShown"><i class="alt"></i>{{ tx('Expected from the model') }}</span>
          </p>
          <div class="readouts" aria-live="polite">
            <div><span>{{ tx('Detections with this setup') }}</span><strong>{{ formatNumber(detections) }}</strong></div>
            <div><span>{{ tx('Detections with every setup') }}</span><strong>{{ formatNumber(total) }}</strong></div>
            <div><span>{{ tx('Electron wavelength λ') }}</span><strong>{{ wavelengthShown ? `${significant(wavelength * 1e12, 3)} pm` : '—' }}</strong></div>
            <div v-if="intermediate"><span>{{ tx('Stripe spacing λL/d') }}</span><strong>{{ wavelengthShown ? `${significant(stripeSpacing * 1e3, 3)} mm` : '—' }}</strong></div>
            <div v-if="advanced" class="wide"><span>{{ tx('Detections needed to tell stripes from a smooth band with this setup') }}</span><strong>{{ needed === null || !neededShown ? '—' : formatNumber(needed) }}</strong></div>
          </div>
          <p v-if="readoutsWait" class="small muted">{{ section('experiment.modelWaits') }}</p>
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
          <p v-if="modelWaits" class="small muted">{{ section('experiment.modelWaits') }}</p>
          <button class="btn" type="button" @click="startAgain(freshSeed())">{{ tx('Start again with a new random seed') }}</button>
          <p class="small muted"><span>{{ tx('Random seed') }}</span> <strong class="seed">{{ seedText }}</strong></p>
          <p class="small muted">{{ tx('The same seed and the same presses give the same detections. A shared link carries the seed, so a class can replay one sample together.') }}</p>
        </aside>
      </div>
      <div class="card published">
        <h3 id="published-title">{{ tx('Published measurements: Davisson and Germer, 1927, a nickel crystal') }}</h3>
        <ResultKind kind="published" />
        <p>{{ tx('Davisson and Germer aimed electrons of a known energy at a crystal of nickel and measured the angles at which beams of them came off. Predict how the wavelengths those angles give compare with h/p before you look.') }}</p>
        <button v-if="!published" type="button" class="btn btn-primary" @click="published = true">{{ tx('Show Davisson and Germer’s measurements') }}</button>
        <template v-else>
          <strong>{{ tx('Wavelength from each beam’s angle, against h/p from its voltage') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 216`" role="img" :aria-label="dataLabel">
            <line class="axis" :x1="dataX(1)" :y1="dataY(1)" :x2="dataX(2.3)" :y2="dataY(1)" />
            <line class="axis" :x1="dataX(1)" y1="12" :x2="dataX(1)" :y2="dataY(1)" />
            <line class="curve-dashed" :x1="dataX(1)" :y1="dataY(1)" :x2="dataX(2.3)" :y2="dataY(2.3)" />
            <template v-for="(c, i) in COMPARED" :key="i">
              <circle v-if="c.beam.azimuth !== '110'" class="dot" :cx="dataX(c.predicted)" :cy="dataY(c.measured)" r="5" />
              <rect v-else class="dot-alt" :x="dataX(c.predicted) - 4.5" :y="dataY(c.measured) - 4.5" width="9" height="9" />
            </template>
            <circle class="ring" :cx="dataX(COMPARED_54_VOLT.predicted)" :cy="dataY(COMPARED_54_VOLT.measured)" r="7" />
            <text v-for="t in dataTicks" :key="`x${t}`" class="tick" :x="dataX(t)" y="194" text-anchor="middle">{{ fixed(t, 1) }}</text>
            <text v-for="t in dataTicks" :key="`y${t}`" class="tick" x="46" :y="dataY(t) + 4" text-anchor="end">{{ fixed(t, 1) }}</text>
            <text class="axis-title" :x="dataX(1.65)" y="212" text-anchor="middle">{{ tx('h/p from the voltage (Å); the vertical axis is d sin θ from the angle (Å)') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="key-dot"></i>{{ txf('Rows of atoms {spacing} Å apart', { spacing: fixed(ROW_SPACING_WIDE, 2) }) }}</span>
            <span><i class="key-square"></i>{{ txf('Rows of atoms {spacing} Å apart', { spacing: fixed(ROW_SPACING_NARROW, 2) }) }}</span>
            <span><i class="key-ring"></i>{{ tx('The 54-volt beam') }}</span>
            <span><i class="dashed"></i>{{ tx('Where the two wavelengths are equal') }}</span>
          </p>
          <div class="readouts">
            <div><span>{{ tx('Beams compared (Table II)') }}</span><strong>{{ formatNumber(COMPARED.length) }}</strong></div>
            <div><span>{{ tx('Within 3 % of h/p') }}</span><strong>{{ txf('{count} of {total}', { count: formatNumber(within), total: formatNumber(COMPARED.length) }) }}</strong></div>
            <div><span>{{ tx('Farthest from h/p') }}</span><strong>{{ txf('{percent} % short', { percent: formatNumber(Math.round(100 * (1 - farthest.ratio))) }) }}</strong></div>
            <div><span>{{ txf('The 54-volt beam: {spacing} Å × sin {angle}°', { spacing: fixed(ROW_SPACING_WIDE, 2), angle: formatNumber(BEAM_54_VOLT.colatitude) }) }}</span><strong>{{ fixed(COMPARED_54_VOLT.measured, 2) }} Å</strong></div>
            <div><span>{{ txf('h/p at {potential} V', { potential: formatNumber(BEAM_54_VOLT.potential) }) }}</span><strong>{{ fixed(COMPARED_54_VOLT.predicted, 2) }} Å</strong></div>
          </div>
          <div class="table-scroll" role="region" tabindex="0" :aria-label="tx('Davisson and Germer’s Table II, with the wavelengths it gives')">
          <table class="data-table">
            <caption>{{ tx('Davisson and Germer’s Table II, with the wavelengths it gives') }}</caption>
            <thead>
              <tr>
                <th scope="col">{{ tx('Direction') }}</th><th scope="col">{{ tx('Voltage (V)') }}</th><th scope="col">{{ tx('Angle θ') }}</th>
                <th scope="col">{{ tx('V^½ sin θ, as printed') }}</th><th scope="col">{{ tx('From the angle, d sin θ (Å)') }}</th><th scope="col">{{ tx('From the voltage, h/p (Å)') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(c, i) in COMPARED" :key="i">
                <td>{{ '{' + c.beam.azimuth + '}' }}</td><td>{{ fixed(c.beam.potential, 1) }}</td><td>{{ formatNumber(c.beam.colatitude) }}°</td>
                <td>{{ fixed(c.beam.printed, 2) }}</td><td>{{ fixed(c.measured, 3) }}</td><td>{{ fixed(c.predicted, 3) }}</td>
              </tr>
            </tbody>
          </table>
          </div>
          <p class="small muted">{{ txf('Each angle is where a beam was strongest, measured from the incoming electrons, after the authors corrected it for a slight tilt of the crystal. Rows of atoms {wide} Å apart give the beams in the {100} and {111} directions, and rows {narrow} Å apart those in the {110} directions.', { wide: fixed(ROW_SPACING_WIDE, 2), narrow: fixed(ROW_SPACING_NARROW, 2) }) }}</p>
          <p class="small muted">{{ tx('These beams come mostly from the top layer of atoms, so they test d sin θ = λ directly. The crystal’s other beams, from deeper layers, lie off this simple rule by up to about 4°, which the authors provisionally put down to their apparatus; they are not plotted.') }}</p>
          <p class="small muted">{{ tx('Their Table I gives a wavelength of 1.67 Å for the 54-volt beam, but that column is calculated from the voltage, not measured.') }}</p>
          <p class="small muted">{{ tx('Source: C. Davisson and L. H. Germer, “Diffraction of electrons by a crystal of nickel”, Physical Review 30, 705 (1927): Table II, p. 725; the 54-volt beam, pp. 716–717.') }}</p>
        </template>
      </div>
      <div class="card published">
        <h3 id="c60-title">{{ tx('Published measurements: Arndt and colleagues, 1999, C₆₀ molecules') }}</h3>
        <ResultKind kind="published" />
        <p>{{ tx('Arndt and colleagues sent C₆₀ molecules, balls of 60 carbon atoms, through a grating with slits 100 nm apart and counted where they arrived. Predict what they recorded before you look.') }}</p>
        <button v-if="!molecules" type="button" class="btn btn-primary" @click="molecules = true">{{ tx('Show the C₆₀ measurements') }}</button>
        <template v-else>
          <div class="readouts">
            <div><span>{{ tx('Mass of one molecule, M') }}</span><strong>{{ formatNumber(C60_MASS_U) }} u</strong></div>
            <div><span>{{ tx('Mass in electron masses') }}</span><strong>{{ formatNumber(Math.round(MASS_IN_ELECTRON_MASSES / 1e4) * 1e4) }}</strong></div>
            <div><span>{{ tx('Most probable speed, measured') }}</span><strong>{{ formatNumber(MOST_PROBABLE_SPEED) }} m/s</strong></div>
            <div><span>{{ tx('Spread of speeds, measured') }}</span><strong>{{ txf('about {percent} %', { percent: formatNumber(Math.round(PRINTED_SPEED_SPREAD * 100)) }) }}</strong></div>
            <div><span>{{ tx('Wavelength h/(Mv)') }}</span><strong>{{ fixed(C60_WAVELENGTH * 1e12, 2) }} pm</strong></div>
            <div><span>{{ tx('Printed in the paper') }}</span><strong>{{ fixed(PRINTED_WAVELENGTH_PM, 1) }} pm</strong></div>
            <div><span>{{ tx('Grating period d') }}</span><strong>{{ formatNumber(GRATING_PERIOD * 1e9) }} nm</strong></div>
            <div><span>{{ tx('First-order angle λ/d, in millionths of a radian (µrad)') }}</span><strong>{{ fixed(FIRST_ORDER_ANGLE * 1e6, 1) }}</strong></div>
            <div class="wide"><span>{{ txf('First-order peaks, {distance} m behind the grating', { distance: fixed(GRATING_TO_DETECTOR, 2) }) }}</span><strong>{{ txf('{offset} µm either side', { offset: fixed(offsetUm, 1) }) }}</strong></div>
          </div>
          <strong>{{ tx('Where the measured speeds put the first-order peaks') }}</strong>
          <svg class="lab-plot" :viewBox="`0 0 ${W} 132`" role="img" :aria-label="moleculeLabel">
            <rect v-for="side in [-1, 1]" :key="`b${side}`" class="band" :x="molX(side < 0 ? -band.far : band.near)" y="14" :width="molX(band.far) - molX(band.near)" height="74" />
            <line v-for="side in [-1, 1]" :key="`o${side}`" class="curve-dashed" :x1="molX(side * offsetUm)" y1="14" :x2="molX(side * offsetUm)" y2="88" />
            <line class="centre" :x1="molX(0)" y1="14" :x2="molX(0)" y2="88" />
            <line class="axis" :x1="molX(-60)" y1="88" :x2="molX(60)" y2="88" />
            <text v-for="t in molTicks" :key="t" class="tick" :x="molX(t)" y="106" text-anchor="middle">{{ formatNumber(t) }}</text>
            <text class="axis-title" :x="molX(0)" y="126" text-anchor="middle">{{ tx('Position across the detector (µm)') }}</text>
          </svg>
          <p class="lab-legend">
            <span><i class="key-centre"></i>{{ tx('Straight through the grating') }}</span>
            <span><i class="dashed"></i>{{ txf('First order at {speed} m/s', { speed: formatNumber(MOST_PROBABLE_SPEED) }) }}</span>
            <span><i class="key-band"></i>{{ txf('First order for speeds from {slow} to {fast} m/s', { slow: formatNumber(Math.round(HALF_MAXIMUM_SPEEDS.slow)), fast: formatNumber(Math.round(HALF_MAXIMUM_SPEEDS.fast)) }) }}</span>
          </p>
          <p class="small muted">{{ tx('This drawing is calculated from the printed speeds, not measured. The measured pattern is printed only as a graph, their Figure 2a, so this page describes it and reads no values from it.') }}</p>
          <p>{{ tx('What they recorded: their Figure 2a shows a central peak and a first-order peak on each side, with well-developed dips between them, which the authors attribute to destructive interference of C₆₀ waves passing through neighbouring slits. Without the grating, the beam (their Figure 2b) has a single narrow peak.') }}</p>
          <p class="small muted">{{ txf('Diffraction theory with the measured speeds reproduces the whole pattern when the open slits are taken to vary around {fitted} nm, narrower than the manufacturer’s {specified} ± {uncertainty} nm; the authors put this down to the molecules’ attraction to the grating’s walls.', {
            fitted: formatNumber(FITTED_SLIT_WIDTH_NM), specified: formatNumber(SPECIFIED_SLIT_WIDTH_NM.value), uncertainty: formatNumber(SPECIFIED_SLIT_WIDTH_NM.uncertainty),
          }) }}</p>
          <p class="small muted">{{ txf('The molecules leave an oven at {from} to {to} K, and on the way each gives off on average {few} to {many} infrared photons with wavelengths of {short} to {long} µm. Those are far longer than the 100 nm between neighbouring slits, so they cannot record which slit a molecule passed, and the pattern survives. Compare the which-path detector in the simulation above.', {
            from: formatNumber(OVEN_TEMPERATURE.from), to: formatNumber(OVEN_TEMPERATURE.to), few: formatNumber(THERMAL_PHOTONS.count.from), many: formatNumber(THERMAL_PHOTONS.count.to),
            short: formatNumber(THERMAL_PHOTONS.wavelengthUm.from), long: formatNumber(THERMAL_PHOTONS.wavelengthUm.to),
          }) }}</p>
          <p class="small muted">{{ txf('The speeds were measured by time of flight. The authors fit them with f(v) = v³ exp(−(v − v₀)²/vₘ²), v₀ = {v0} m/s and vₘ = {vm} m/s, which peaks at {peak} m/s and is {width} % wide at half its maximum, close to the printed {speed} m/s and 60 %.', {
            v0: formatNumber(SPEED_FIT.v0), vm: formatNumber(SPEED_FIT.vm), peak: formatNumber(Math.round(FITTED_PEAK_SPEED)), width: formatNumber(Math.round(FITTED_SPEED_SPREAD * 100)), speed: formatNumber(MOST_PROBABLE_SPEED),
          }) }}</p>
          <p class="small muted">{{ tx('Source: M. Arndt, O. Nairz, J. Vos-Andreae, C. Keller, G. van der Zouw and A. Zeilinger, “Wave–particle duality of C₆₀ molecules”, Nature 401, 680 (1999): the set-up, speeds and wavelength, p. 680; the pattern and its fit, Figure 2 and p. 681; the photons, p. 681; the size of the molecule, p. 682.') }}</p>
        </template>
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
          <p>{{ tx('With the slit recorded, the alternatives are distinguishable, and the probability P′(x) has no cross term:') }}</p>
          <MathFormula display tex="P'(x) = |\psi_1|^2 + |\psi_2|^2" />
          <h3>{{ tx('Electrons scattered by a crystal') }}</h3>
          <p>{{ tx('Electrons that meet a crystal head on are scattered by its rows of atoms. A beam leaves wherever the waves from neighbouring rows, d apart, differ in path by one wavelength: the rule that also places the stripes. For Davisson and Germer’s 54-volt beam:') }}</p>
          <MathFormula display :tex="`d\\sin\\theta = \\lambda = \\frac{h}{\\sqrt{2meV}}, \\qquad ${texNumber(ROW_SPACING_WIDE, 3)}\\,\\text{\\AA} \\times \\sin ${texNumber(BEAM_54_VOLT.colatitude, 2)}^{\\circ} = ${texNumber(COMPARED_54_VOLT.measured, 3)}\\,\\text{\\AA}, \\qquad \\frac{h}{\\sqrt{2me \\cdot ${texNumber(BEAM_54_VOLT.potential, 2)}\\,\\text{V}}} = ${texNumber(COMPARED_54_VOLT.predicted, 3)}\\,\\text{\\AA}`" />
          <h3>{{ tx('A whole molecule’s wavelength') }}</h3>
          <p>{{ tx('A molecule moves as one body, so its wavelength comes from its whole mass M. The grating sends a first-order peak where d sin θ = λ, a distance L tan θ from the straight-through beam. For C₆₀ at its most probable speed:') }}</p>
          <MathFormula display :tex="`\\lambda = \\frac{h}{Mv} = \\frac{6.626 \\times 10^{-34}\\,\\text{J s}}{${texNumber(C60_MASS * 1e24, 4)} \\times 10^{-24}\\,\\text{kg} \\times ${texNumber(MOST_PROBABLE_SPEED, 3)}\\,\\text{m/s}} = ${texNumber(C60_WAVELENGTH * 1e12, 3)}\\,\\text{pm}, \\qquad \\theta_1 \\approx \\frac{\\lambda}{d} = ${texNumber(FIRST_ORDER_ANGLE * 1e6, 3)}\\,\\mu\\text{rad}, \\qquad x_1 \\approx L\\theta_1 = ${texNumber(offsetUm, 3)}\\,\\mu\\text{m}`" />
          <p>{{ txf('That wavelength is almost {ratio} times smaller than the molecule and about {count} times smaller than the gap between neighbouring slits.', { ratio: formatNumber(SIZE_RATIO), count: formatNumber(Math.round(PERIOD_IN_WAVELENGTHS / 1000) * 1000) }) }}</p>
        </template>
        <template v-if="advanced">
          <h3>{{ tx('The full pattern, and when the sample decides') }}</h3>
          <p>{{ tx('For slits of width a, each single-slit amplitude is a sinc function, which sets the envelope of the stripes:') }}</p>
          <MathFormula display :tex="`I(\\theta) \\propto \\cos^2\\!\\left(\\frac{\\pi d \\sin\\theta}{\\lambda}\\right) \\mathrm{sinc}^2\\!\\left(\\frac{\\pi a \\sin\\theta}{\\lambda}\\right), \\qquad a = ${texNumber(SLIT_WIDTH * 1e9, 2)}\\,\\text{nm}`" />
          <p>{{ tx('A sample of N detections with counts N_b in each bin favours the pattern under which it is more likely. The prediction cards wait for the fewest detections N at which a sample from the true pattern p favours it over every wrong pattern q in at least 95 % of samples, whichever pattern is true, at N and at every larger number, and never for fewer than 100, so that the stripes are plain to see. Writing p̂ for the pattern the sample favours, a bound that needs no approximation guarantees it:') }}</p>
          <MathFormula display tex="\ln\frac{P(N_b \mid p)}{P(N_b \mid q)} = \sum_b N_b \ln\frac{p_b}{q_b} > 0, \qquad \Pr(\hat{p} \ne p) \le \sum_q \Big(\sum_b \sqrt{p_b\, q_b}\Big)^{N} \le 0.05" />
          <h3>{{ tx('De Broglie’s wavelength in 1927') }}</h3>
          <p>{{ txf('Davisson and Germer wrote de Broglie’s wavelength as λ = (150/V)^½ Å. Today’s exact constants give a wavelength {percent} % longer, too little to change the comparison:', { percent: fixed(unitDifference, 2) }) }}</p>
          <MathFormula display :tex="`\\lambda = \\frac{h}{\\sqrt{2meV}} = \\frac{${texNumber(unitConstant, 4)}}{\\sqrt{V/(1\\,\\text{V})}}\\,\\text{\\AA}, \\qquad \\sqrt{150} = ${texNumber(Math.sqrt(150), 4)}`" />
          <h3>{{ tx('A spread of speeds blurs the side peaks') }}</h3>
          <p>{{ txf('A first-order peak lands at a distance inversely proportional to the speed, while the straight-through peak does not depend on it. Speeds from {slow} to {fast} m/s, where the authors’ fit is above half its maximum, spread the first-order peaks from {near} to {far} µm, so the side peaks are smeared and the central one is not:', {
            slow: formatNumber(Math.round(HALF_MAXIMUM_SPEEDS.slow)), fast: formatNumber(Math.round(HALF_MAXIMUM_SPEEDS.fast)), near: fixed(band.near, 1), far: fixed(band.far, 1),
          }) }}</p>
          <MathFormula display :tex="`x_1 \\approx \\frac{L h}{M v d}, \\qquad x_1(${texNumber(Math.round(HALF_MAXIMUM_SPEEDS.fast), 3)}\\,\\text{m/s}) = ${texNumber(band.near, 3)}\\,\\mu\\text{m}, \\qquad x_1(${texNumber(Math.round(HALF_MAXIMUM_SPEEDS.slow), 3)}\\,\\text{m/s}) = ${texNumber(band.far, 3)}\\,\\mu\\text{m}`" />
        </template>
      </section>
    </details>
    <details class="lesson-disclosure">
      <summary>{{ section('experiment.section.meaningDisclosure') }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ section('experiment.section.meaning') }}</h2>
        <MeaningStatements :statements="MEANING" :translate="tx" />
        <h3 id="assumptions-title">{{ section('experiment.section.assumptions') }}</h3>
        <p>{{ tx('A far-field model: the screen is 1 m from the slits, every electron has the same energy, and each slit is 60 nm wide with perfect edges. The which-path detector records the slit perfectly and changes nothing else. Each detection is drawn by a seeded pseudo-random generator from the model’s probabilities: the dots are simulated, not measured. The only measured values on this page are Davisson and Germer’s and Arndt and colleagues’, each in its own panel.') }}</p>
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
/* The screen is dark in both themes, so the ring is light on it. */
.screen .newest-ring { stroke: var(--brand-mist); }
.model-area { fill: var(--warn-soft); stroke: none; opacity: .7; }
.check { display: flex; align-items: center; gap: 8px; font-size: .9rem; }
.check input { accent-color: var(--accent); width: 18px; height: 18px; }
.seed { font-variant-numeric: tabular-nums; }
.published { margin-top: 14px; display: grid; gap: 10px; justify-items: start; }
.published > * { width: 100%; }
.published > button { width: auto; }
.published .lab-plot { max-width: 640px; }
.table-scroll { overflow-x: auto; }
.table-scroll .data-table { min-width: 560px; }
.published h3 { margin: 0; }
.lab-plot .ring { fill: none; stroke: var(--text); stroke-width: 2; }
.lab-legend i.key-dot, .lab-legend i.key-square, .lab-legend i.key-ring { width: 10px; height: 10px; border: none; vertical-align: middle; }
.lab-legend i.key-dot { border-radius: 50%; background: var(--accent); }
.lab-legend i.key-square { background: var(--warn); }
.lab-legend i.key-ring { border-radius: 50%; border: 2px solid var(--text); width: 12px; height: 12px; }
.lab-plot .band { fill: var(--accent); opacity: .25; }
.lab-plot .centre { stroke: var(--text); stroke-width: 3; }
.lab-legend i.key-band { width: 14px; height: 10px; border: none; background: var(--accent); opacity: .4; vertical-align: middle; }
.lab-legend i.key-centre { width: 3px; height: 12px; border: none; background: var(--text); vertical-align: middle; }
</style>
