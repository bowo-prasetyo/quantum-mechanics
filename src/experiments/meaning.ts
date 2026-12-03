/**
 * The four kinds of statement in every Meaning section (vision principle 6).
 *
 * Each experiment's meaning.ts lists its statements in English, marked with
 * their kind; the page renders them with MeaningStatements.vue and translates
 * them through its copy.ts. meaning.test.ts checks that every experiment has at
 * least one observation and one prediction, and that no interpretation is
 * written as settled fact.
 */

export type StatementKind = 'observation' | 'prediction' | 'postulate' | 'interpretation'

export const STATEMENT_KINDS: readonly StatementKind[] = ['observation', 'prediction', 'postulate', 'interpretation']

export interface MeaningStatement {
  readonly kind: StatementKind
  readonly text: string
}

/** The four kinds of result an experiment can show (vision principle 13). */
export type ResultKind = 'published' | 'exact' | 'numerical' | 'simulated'
