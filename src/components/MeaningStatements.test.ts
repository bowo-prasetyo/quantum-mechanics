// @vitest-environment jsdom
import { createApp, h } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import MeaningStatements from './MeaningStatements.vue'
import { MEANING } from '@/experiments/bell-test/meaning'

describe('MeaningStatements', () => {
  let app: ReturnType<typeof createApp> | undefined
  afterEach(() => app?.unmount())

  it('shows what the model shows and what a laboratory measured under separate headings', () => {
    const root = document.createElement('div')
    app = createApp({ render: () => h(MeaningStatements, { statements: MEANING, translate: (text: string) => text }) })
    app.mount(root)
    const groups = Array.from(root.querySelectorAll('.statement-group'))
    expect(groups.map((g) => g.querySelector('h3')!.textContent)).toEqual([
      'Observation in the model', 'Observation in the laboratory', 'Prediction', 'Postulate', 'Interpretation',
    ])
    expect(groups[0]!.textContent).toContain('In this simulation')
    expect(groups[0]!.textContent).not.toContain('2.42')
    expect(groups[1]!.textContent).toContain('2.42 ± 0.20')
    expect(root.querySelectorAll('li')).toHaveLength(MEANING.length)
  })
})
