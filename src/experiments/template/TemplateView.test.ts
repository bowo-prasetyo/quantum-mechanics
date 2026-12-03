// @vitest-environment jsdom
import { createApp, defineComponent, h, nextTick, type App } from 'vue'
import { RouterView } from 'vue-router'
import { afterEach, describe, expect, it } from 'vitest'
import { router } from '@/router'
import { setLocale, type Locale } from '@/i18n'
import { useLevel } from '@/composables/useLevel'
import { localizePredictions } from '@/i18n/experiment-content'
import { formatNumber } from '@/i18n/formatters'
import { PREDICTIONS, REQUIRED } from './predictions'

/**
 * The P0 acceptance test (roadmap): the template page, built from the
 * catalogue, works in all three languages with a seeded statistical prediction
 * that unlocks only when the run has enough events, and the same seed replays
 * the same outcomes.
 */
window.matchMedia ??= ((query: string) => ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
window.scrollTo = (() => undefined) as typeof window.scrollTo

let app: App | null = null

async function settle(): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await nextTick()
  }
}

async function mount(path: string): Promise<HTMLElement> {
  app?.unmount()
  document.body.innerHTML = '<div id="root"></div>'
  await router.push(path)
  await router.isReady()
  app = createApp(defineComponent({ render: () => h(RouterView) }))
  app.use(router)
  app.mount('#root')
  await settle()
  return document.getElementById('root')!
}

const card = (root: HTMLElement, index: number) => root.querySelectorAll<HTMLElement>('article.prediction')[index]!
const runButtons = (root: HTMLElement) => root.querySelectorAll<HTMLButtonElement>('.run-buttons button')
const strip = (root: HTMLElement) => root.querySelector('.strip')!.getAttribute('aria-label')! + Array.from(root.querySelectorAll('.strip span[aria-hidden]')).map((s) => s.textContent).join('')

async function lockIn(predictionCard: HTMLElement, option: string): Promise<void> {
  const input = predictionCard.querySelector<HTMLInputElement>(`input[value="${option}"]`)!
  input.checked = true
  input.dispatchEvent(new Event('change'))
  await nextTick()
  predictionCard.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
  await nextTick()
}

async function press(button: HTMLButtonElement, times = 1): Promise<void> {
  for (let i = 0; i < times; i++) button.click()
  await nextTick()
}

afterEach(() => {
  app?.unmount()
  app = null
  setLocale('en')
  useLevel().value = 'beginner'
})

describe('template experiment (P0 acceptance)', () => {
  it.each<Locale>(['en', 'id', 'ja'])('unlocks the frequency prediction only after enough events, in %s', async (locale) => {
    setLocale(locale)
    const root = await mount('/template?p=0.7&seed=12345&level=beginner')
    const frequency = localizePredictions('template', PREDICTIONS, locale).find((p) => p.id === 'frequency')!
    const target = card(root, 1)
    expect(target.textContent).toContain(frequency.question)
    expect(target.dataset.stage).toBe('predict')

    await lockIn(target, 'half')
    expect(target.dataset.stage).toBe('observe')

    // 80 events: still too few to tell 0.7 from 0.5, so the card says nothing about the prediction yet.
    await press(runButtons(root)[1]!, 8)
    expect(target.dataset.stage).toBe('observe')
    const progress = target.querySelector('progress')!
    expect(progress.getAttribute('value')).toBe('80')
    expect(progress.getAttribute('max')).toBe(String(REQUIRED.frequency))
    expect(target.textContent).toContain(formatNumber(REQUIRED.frequency))
    expect(target.textContent).not.toContain(frequency.explanation)

    // Ten more events reach the required number: the explanation unlocks, and says the evidence differs.
    await press(runButtons(root)[1]!)
    expect(target.dataset.stage).toBe('explain')
    expect(target.textContent).toContain(frequency.explanation)
    expect(target.querySelector('.verdict.wrong')).not.toBeNull()

    // Events at another setting do not count towards the pattern prediction, which asks for P(up) = 0.50.
    expect(card(root, 0).dataset.stage).toBe('predict')
  })

  it('shows the intermediate prediction only from Intermediate, and never hides the beginner ones', async () => {
    const beginner = await mount('/template?level=beginner&seed=1')
    expect(beginner.querySelectorAll('article.prediction')).toHaveLength(2)
    const intermediate = await mount('/template?level=intermediate&seed=1')
    expect(intermediate.querySelectorAll('article.prediction')).toHaveLength(3)
  })

  it('replays the same outcomes from the same seed and the same presses', async () => {
    const first = await mount('/template?p=0.3&seed=777')
    await press(runButtons(first)[1]!, 3)
    const recorded = strip(first)
    expect(recorded).toMatch(/[↑↓]{30}$/)

    const replay = await mount('/template?p=0.3&seed=778')
    await press(runButtons(replay)[1]!, 3)
    expect(strip(replay)).not.toBe(recorded)

    const again = await mount('/template?p=0.3&seed=777')
    await press(runButtons(again)[1]!, 3)
    expect(strip(again)).toBe(recorded)
  })
})
