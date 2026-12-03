import { describe, expect, it } from 'vitest'
import { STATEMENT_KINDS, type MeaningStatement } from './meaning'

/**
 * Every experiment's Meaning section separates what was observed, what the
 * model predicts, what the theory assumes and what is a matter of
 * interpretation (vision principle 6).
 */
const meanings = import.meta.glob<{ MEANING: readonly MeaningStatement[] }>('./*/meaning.ts', { eager: true })

/** Words that present an interpretation as settled fact. */
const SETTLED = /\b(proves?|proven|settled|definitely|certainly|really is)\b/i

describe('Meaning statements', () => {
  it('finds every experiment’s Meaning, the template included', () => {
    expect(Object.keys(meanings)).toContain('./template/meaning.ts')
  })

  for (const [path, { MEANING }] of Object.entries(meanings)) {
    describe(path, () => {
      it('marks every statement with one of the four kinds', () => {
        for (const statement of MEANING) expect(STATEMENT_KINDS, statement.text).toContain(statement.kind)
      })

      it('includes at least one observation and one prediction', () => {
        expect(MEANING.some((s) => s.kind === 'observation')).toBe(true)
        expect(MEANING.some((s) => s.kind === 'prediction')).toBe(true)
      })

      it('never writes an interpretation as settled fact', () => {
        for (const statement of MEANING.filter((s) => s.kind === 'interpretation')) expect(statement.text).not.toMatch(SETTLED)
      })

      it('names a simulation as a simulation in its observations', () => {
        // An observation is either from a real laboratory or explicitly from this simulation.
        for (const statement of MEANING.filter((s) => s.kind === 'observation')) expect(statement.text).toMatch(/simulation|real|measured|laborator|experiment/i)
      })
    })
  }

  it('the settled-fact check catches the words it is meant to', () => {
    expect('Bell tests prove that outcomes are random.').toMatch(SETTLED)
    expect('The wave function really is a physical wave.').toMatch(SETTLED)
    expect('Bell tests rule out local properties fixed in advance.').not.toMatch(SETTLED)
  })
})
