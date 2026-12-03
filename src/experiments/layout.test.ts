import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Every experiment page follows one layout, so learners always find the same
 * things in the same place:
 *
 *   header → Share → investigation guide (ExperimentGuide)
 *   → 1 Predict (shared prediction cards)
 *   → 2 Experiment, saying what kind of result it shows (ResultKind)
 *   → 3 Mathematics, collapsed in a disclosure
 *   → 4 Meaning, collapsed in a disclosure: the four kinds of statement, then the model's assumptions
 *   → next steps
 *
 * Predict and Experiment are always open; Mathematics and Meaning start
 * collapsed so the page leads with the phenomenon. The guide never explains a
 * result: explanations come after the evidence.
 */

const root = join(__dirname)
const pages = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((dir) => readdirSync(join(root, dir.name)).filter((file) => file.endsWith('View.vue')).map((file) => join(dir.name, file)))

function template(path: string): string {
  const source = readFileSync(join(root, path), 'utf8')
  return source.slice(source.indexOf('<template>'))
}

/** True when the section headed by `headingId` sits directly inside a lesson disclosure. */
function wrappedInDisclosure(text: string, headingId: string): boolean {
  const heading = text.indexOf(`id="${headingId}"`)
  const open = text.lastIndexOf('<details class="lesson-disclosure">', heading)
  return open >= 0 && text.lastIndexOf('</details>', heading) < open
}

describe('experiment page layout', () => {
  it('finds every experiment page, the template included', () => {
    expect(pages).toContain(join('template', 'TemplateView.vue'))
  })

  for (const page of pages) {
    describe(page, () => {
      const text = template(page)

      it('puts the sections in the standard order', () => {
        const order = [
          '<header class="lesson-head"',
          '<ShareExperiment',
          '<ExperimentGuide',
          'id="predict-title"',
          '<PredictionCard',
          'id="experiment-title"',
          '<ResultKind',
          'id="maths-title"',
          'id="meaning-title"',
          '<MeaningStatements',
          'id="assumptions-title"',
          '<nav class="next card"',
        ]
        let position = -1
        for (const marker of order) {
          const found = text.indexOf(marker, position + 1)
          expect(found, `${marker} should follow the previous section`).toBeGreaterThan(position)
          position = found
        }
      })

      it('keeps Mathematics and Meaning in collapsed disclosures', () => {
        expect(wrappedInDisclosure(text, 'maths-title')).toBe(true)
        expect(wrappedInDisclosure(text, 'meaning-title')).toBe(true)
        expect(text).not.toMatch(/<details class="lesson-disclosure"[^>]*\sopen/)
      })

      it('uses the shared prediction cards and Meaning statements, once each section', () => {
        expect(text.match(/<MeaningStatements/g)?.length).toBe(1)
        expect(text).not.toMatch(/type="radio"/)
      })

      it('lets a teacher share the setup as a link', () => {
        expect(readFileSync(join(root, page), 'utf8')).toContain('useQuerySync(')
      })
    })
  }
})
