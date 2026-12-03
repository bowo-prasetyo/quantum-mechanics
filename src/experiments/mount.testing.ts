import { createApp, defineComponent, h, nextTick, type App } from 'vue'
import { RouterView } from 'vue-router'
import { router } from '@/router'

/**
 * Mounts the app's router view at a path in jsdom, for the experiment pages'
 * acceptance tests. Test-only: kept out of the app build (tsconfig.app.json).
 */
window.matchMedia ??= ((query: string) => ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
window.scrollTo = (() => undefined) as typeof window.scrollTo
// Animation frames run as soon as possible, each 50 ms later on the page's clock, so a test can play a run to its end quickly.
let clock = 0
window.requestAnimationFrame = ((callback: FrameRequestCallback) => setTimeout(() => callback((clock += 50)), 0) as unknown as number) as typeof window.requestAnimationFrame
window.cancelAnimationFrame = ((handle: number) => clearTimeout(handle)) as typeof window.cancelAnimationFrame

let app: App | null = null

export async function settle(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await nextTick()
  }
}

export async function mount(path: string): Promise<HTMLElement> {
  unmount()
  document.body.innerHTML = '<div id="root"></div>'
  await router.push(path)
  await router.isReady()
  app = createApp(defineComponent({ render: () => h(RouterView) }))
  app.use(router)
  app.mount('#root')
  await settle()
  return document.getElementById('root')!
}

export function unmount(): void {
  app?.unmount()
  app = null
}

export const card = (root: HTMLElement, index: number) => root.querySelectorAll<HTMLElement>('article.prediction')[index]!

export async function lockIn(predictionCard: HTMLElement, option: string): Promise<void> {
  const input = predictionCard.querySelector<HTMLInputElement>(`input[value="${option}"]`)!
  input.checked = true
  input.dispatchEvent(new Event('change'))
  await nextTick()
  predictionCard.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
  await nextTick()
}

/** Set a range input as a learner dragging it would. */
export async function slide(root: HTMLElement, index: number, value: number): Promise<void> {
  const input = root.querySelectorAll<HTMLInputElement>('input[type="range"]')[index]!
  input.value = String(value)
  input.dispatchEvent(new Event('input'))
  await nextTick()
}

export async function click(button: HTMLButtonElement, times = 1): Promise<void> {
  for (let i = 0; i < times; i++) button.click()
  await nextTick()
}

/** A button found by its visible text. */
export function button(root: HTMLElement, text: string): HTMLButtonElement {
  const found = Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === text)
  if (!found) throw new Error(`No button “${text}”`)
  return found
}
